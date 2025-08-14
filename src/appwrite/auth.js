import conf from "@/conf/conf.js";
import { Account, Client, ID } from "appwrite";

export class AuthService {
  client = new Client();
  account;

  constructor() {
    this.client
      .setEndpoint(conf.appwriteUrl)
      .setProject(conf.appwriteProjectId);
    this.account = new Account(this.client);
  }

  async loadUser() {
    try {
      const user = await this.getCurrentUser();
      console.log("User:", user);
      return user;
    } catch (error) {
      console.log("No active session", error);
      return null;
    }
  }

  // Create account and auto-login
  async createAccount({ email, password, name }) {
    try {
      // Validate input
      if (!email || !password || !name) {
        throw new Error("All fields are required");
      }

      if (password.length < 8) {
        throw new Error("Password must be at least 8 characters long");
      }

      const userAccount = await this.account.create(
        ID.unique(),
        email,
        password,
        name
      );

      if (userAccount) {
        return await this.login({ email, password });
      }

      return userAccount;
    } catch (error) {
      console.error("Appwrite service :: createAccount :: error", error);
      
      // Provide user-friendly error messages
      if (error.code === 409) {
        throw new Error("An account with this email already exists");
      } else if (error.code === 400) {
        throw new Error("Invalid email format or password requirements not met");
      } else if (error.message) {
        throw new Error(error.message);
      } else {
        throw new Error("Failed to create account. Please try again.");
      }
    }
  }

  async login({ email, password }) {
    try {
      if (!email || !password) {
        throw new Error("Email and password are required");
      }

      const session = await this.account.createEmailPasswordSession(email, password);
      return session;
    } catch (error) {
      console.error("Appwrite service :: login :: error", error);
      
      if (error.code === 401) {
        throw new Error("Invalid email or password");
      } else if (error.code === 429) {
        throw new Error("Too many login attempts. Please try again later.");
      } else if (error.message) {
        throw new Error(error.message);
      } else {
        throw new Error("Login failed. Please try again.");
      }
    }
  }

  async getCurrentUser() {
    try {
      return await this.account.get();
    } catch (error) {
      if (error.code === 401) {
        console.warn("No active session found");
      } else {
        console.error("Appwrite service :: getCurrentUser :: error", error);
      }
      return null;
    }
  }

  async logout() {
    try {
      await this.account.deleteSessions();
      console.log("User logged out successfully");
    } catch (error) {
      console.error("Appwrite service :: logout :: error", error);
      // Don't throw error on logout failure as user might already be logged out
    }
  }
}

const authService = new AuthService();

export default authService;

export const login = async ({ email, password }) =>
  authService.login({ email, password });
export const logout = async () => authService.logout();
export const getCurrentUser = async () => authService.getCurrentUser();
export const createAccount = async (data) => authService.createAccount(data);
