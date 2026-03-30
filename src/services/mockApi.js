import { seedPosts, seedUsers } from "../data/mockData";
import { ADMIN_USER } from "../constants/adminUser";

const DB_KEY = "sociopedia-mock-db";

const clone = (value) => JSON.parse(JSON.stringify(value));

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.readAsDataURL(file);
  });

const sanitizeUser = (user) => {
  const { password, ...safeUser } = user;
  return safeUser;
};

const formatFriend = (user) => ({
  _id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  occupation: user.occupation,
  location: user.location,
  picturePath: user.picturePath,
});

const generateId = (prefix) => {
  const randomId =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : Date.now();

  return `${prefix}-${randomId}`;
};

const createSeedDatabase = () => ({
  // El admin tambien forma parte de la base mock para evitar errores al abrir perfil,
  // conexiones o cualquier otra vista que consulte usuarios por id.
  users: [clone(ADMIN_USER), ...clone(seedUsers)],
  posts: clone(seedPosts),
});

const syncAdminUser = (database) => {
  const adminIndex = database.users.findIndex(({ _id }) => _id === ADMIN_USER._id);

  if (adminIndex === -1) {
    database.users.unshift(clone(ADMIN_USER));
    return database;
  }

  // Si el localStorage tenia una version vieja del admin, se actualiza automaticamente.
  database.users[adminIndex] = {
    ...database.users[adminIndex],
    ...clone(ADMIN_USER),
  };

  return database;
};

const loadDatabase = () => {
  const storedValue = localStorage.getItem(DB_KEY);
  if (!storedValue) {
    const seedDatabase = createSeedDatabase();
    localStorage.setItem(DB_KEY, JSON.stringify(seedDatabase));
    return seedDatabase;
  }

  const database = JSON.parse(storedValue);
  const syncedDatabase = syncAdminUser(database);
  saveDatabase(syncedDatabase);
  return syncedDatabase;
};

const saveDatabase = (database) => {
  localStorage.setItem(DB_KEY, JSON.stringify(database));
};

const sortPostsByDate = (posts) =>
  [...posts].sort(
    (left, right) => new Date(right.createdAt) - new Date(left.createdAt)
  );

const findUserOrThrow = (database, userId) => {
  const user = database.users.find(({ _id }) => _id === userId);

  if (!user) {
    throw new Error("User not found");
  }

  return user;
};

export const loginUser = async ({ email, password }) => {
  const database = loadDatabase();
  const user = database.users.find(
    (entry) => entry.email.toLowerCase() === email.toLowerCase()
  );

  if (!user || user.password !== password) {
    throw new Error("Invalid email or password");
  }

  return {
    token: `mock-token-${user._id}`,
    user: sanitizeUser(user),
  };
};

export const registerUser = async ({
  firstName,
  lastName,
  email,
  password,
  location,
  occupation,
  picture,
}) => {
  const database = loadDatabase();
  const existingUser = database.users.find(
    (entry) => entry.email.toLowerCase() === email.toLowerCase()
  );

  if (existingUser) {
    throw new Error("A user with this email already exists");
  }

  const picturePath = picture ? await readFileAsDataUrl(picture) : "";

  const newUser = {
    _id: generateId("user"),
    firstName,
    lastName,
    email,
    password,
    picturePath,
    friends: [],
    location,
    occupation,
    viewedProfile: Math.floor(Math.random() * 10000),
    impressions: Math.floor(Math.random() * 10000),
  };

  database.users.push(newUser);
  saveDatabase(database);

  return sanitizeUser(newUser);
};

export const getUserById = async (userId) => {
  const database = loadDatabase();
  const user = findUserOrThrow(database, userId);
  return sanitizeUser(user);
};

export const getUserFriends = async (userId) => {
  const database = loadDatabase();
  const user = findUserOrThrow(database, userId);

  return user.friends
    .map((friendId) => database.users.find(({ _id }) => _id === friendId))
    .filter(Boolean)
    .map(formatFriend);
};

export const toggleFriend = async (userId, friendId) => {
  const database = loadDatabase();
  const user = findUserOrThrow(database, userId);
  const friend = findUserOrThrow(database, friendId);

  if (user.friends.includes(friendId)) {
    user.friends = user.friends.filter((id) => id !== friendId);
    friend.friends = friend.friends.filter((id) => id !== userId);
  } else {
    user.friends.push(friendId);
    friend.friends.push(userId);
  }

  saveDatabase(database);

  return user.friends
    .map((id) => database.users.find(({ _id }) => _id === id))
    .filter(Boolean)
    .map(formatFriend);
};

export const getFeedPosts = async () => {
  const database = loadDatabase();
  return sortPostsByDate(database.posts);
};

export const getPostsByUser = async (userId) => {
  const database = loadDatabase();
  return sortPostsByDate(database.posts.filter((post) => post.userId === userId));
};

export const createPost = async ({ userId, description, imageFile }) => {
  const database = loadDatabase();
  const user = findUserOrThrow(database, userId);
  const picturePath = imageFile ? await readFileAsDataUrl(imageFile) : "";

  const newPost = {
    _id: generateId("post"),
    userId,
    firstName: user.firstName,
    lastName: user.lastName,
    location: user.location,
    description,
    picturePath,
    userPicturePath: user.picturePath,
    likes: {},
    comments: [],
    createdAt: new Date().toISOString(),
  };

  database.posts.unshift(newPost);
  saveDatabase(database);

  return sortPostsByDate(database.posts);
};

export const deletePost = async ({ postId, userId }) => {
  const database = loadDatabase();
  const postToDelete = database.posts.find(({ _id }) => _id === postId);

  if (!postToDelete) {
    throw new Error("Post not found");
  }

  // Solo el autor del post puede eliminarlo desde el frontend.
  if (postToDelete.userId !== userId) {
    throw new Error("You are not allowed to delete this post");
  }

  database.posts = database.posts.filter(({ _id }) => _id !== postId);
  saveDatabase(database);

  return sortPostsByDate(database.posts);
};

export const togglePostLike = async ({ postId, userId }) => {
  const database = loadDatabase();
  const post = database.posts.find(({ _id }) => _id === postId);

  if (!post) {
    throw new Error("Post not found");
  }

  if (post.likes[userId]) {
    delete post.likes[userId];
  } else {
    post.likes[userId] = true;
  }

  saveDatabase(database);
  return clone(post);
};
