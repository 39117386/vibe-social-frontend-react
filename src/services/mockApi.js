import { seedPosts, seedUsers } from "../data/mockData";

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
  users: clone(seedUsers),
  posts: clone(seedPosts),
});

const loadDatabase = () => {
  const storedValue = localStorage.getItem(DB_KEY);
  if (!storedValue) {
    const seedDatabase = createSeedDatabase();
    localStorage.setItem(DB_KEY, JSON.stringify(seedDatabase));
    return seedDatabase;
  }

  return JSON.parse(storedValue);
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
