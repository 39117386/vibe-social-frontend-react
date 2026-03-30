// Usuario admin centralizado para reutilizarlo en login y en los datos mock.
export const ADMIN_USER = {
  _id: "admin-user",
  firstName: "Admin",
  lastName: "perez",
  username: "admin",
  email: "admin@gmail.com",
  password: "Admin123",
  // Usa una imagen local ya existente en public/assets para el avatar del admin.
  picturePath: "p1.jpeg",
  friends: [],
  location: "Dashboard",
  occupation: "Administrator",
  viewedProfile: 0,
  impressions: 0,
};
