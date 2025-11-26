import "server-only";
import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import User from "@/models/user"
import bcrypt from "bcryptjs";
import connectDB from "@/lib/mongodb";

export const { handlers, signIn, signOut, auth } = NextAuth({
    providers: [
        Credentials({
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                await connectDB();
                const { email, password } = credentials;
                const user = await User.findOne({ email, isActive: true });
                if (!user) throw new Error("User not found or inactive");
                const isPasswordValid = await bcrypt.compare(password as string, user.password);
                if (!isPasswordValid) throw new Error("Invalid password");
                return {
                    id: (user as any)._id.toString(),
                    name: (user as any).name,
                    email: (user as any).email,
                    role: (user as any).role
                };
            }
        })
    ],
    session: {
        strategy: "jwt",
    },
    secret: process.env.NEXTAUTH_SECRET,
    callbacks: {
        async jwt({ token, user, trigger, session }) {
            // Initial sign-in
            if (user) {
                token.id = user.id;
                token.role = user.role;
                token.name = user.name;
                token.email = user.email;
            }
            
            // Handle session updates
            if (trigger === "update" && session) {
                if (session.user?.role) token.role = session.user.role;
                if (session.user?.name) token.name = session.user.name;
                if (session.user?.email) token.email = session.user.email;
            }
            
            return token;
        },
        async session({ session, token }) {
            if (token.id) {
                session.user.id = token.id as string;
            }
            if (token.role) {
                session.user.role = token.role as "admin" | "doctor" | "patient";
            }
            if (token.name) {
                session.user.name = token.name as string;
            }
            if (token.email) {
                session.user.email = token.email as string;
            }
            return session;
        }
    },
    pages: {
        signIn: '/auth/signin',
    },
    debug: process.env.NODE_ENV === 'development',
})