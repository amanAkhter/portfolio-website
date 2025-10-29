// the one email allowed to ever become an admin — a stray
// Google sign-in from anyone else never gets an admins/{uid} doc created
export const adminConfig = {
  ownerEmail: process.env.ADMIN_ALLOWED_EMAIL,
};
