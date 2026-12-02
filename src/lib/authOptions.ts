
import type { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";

import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";

const authOptions: AuthOptions = {
  session: {
    strategy: "jwt",
  },

  providers: [
    CredentialsProvider({
      name: "Credentials",

      credentials: {
        email: {
          label: "Email",
          type: "email",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },

      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) {
          return null;
        }

        await connectToDatabase();

        const email = credentials.email.trim().toLowerCase();

        const user = await User.findOne({ email }).select("+password");

        if (!user || !user.password) {
          return null;
        }

        const isPasswordCorrect = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isPasswordCorrect) {
          return null;
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image: user.image,
        };
      },
    }),

    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],

  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        if (!user.email) {
          return false;
        }

        await connectToDatabase();

        const email = user.email.toLowerCase();

        const existingUser = await User.findOne({ email });

        if (!existingUser) {
          await User.create({
            name: user.name || "Google User",
            email,
            image: user.image || "",
            role: "USER",
          });
        }
      }

      return true;
    },

    async jwt({ token, user }) {
      if (user?.email) {
        await connectToDatabase();

        const databaseUser = await User.findOne({
          email: user.email.toLowerCase(),
        });

        if (databaseUser) {
          token.id = databaseUser._id.toString();
          token.role = databaseUser.role;
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "USER" | "ADMIN";
      }

      return session;
    },
  },

  pages: {
    signIn: "/login",
  },
};

export default authOptions;
