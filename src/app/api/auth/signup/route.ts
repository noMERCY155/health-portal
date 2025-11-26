import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import User from "@/models/user";
import connectDB from "@/lib/mongodb";

export async function POST(request: Request) {
    try {
        const { name, email, password, role = "patient" } = await request.json();
        
        // Validate required fields
        if (!name || !email || !password) {
            return NextResponse.json({ 
                error: "Name, email, and password are required" 
            }, { status: 400 });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return NextResponse.json({ 
                error: "Invalid email format" 
            }, { status: 400 });
        }

        // Validate password strength
        if (password.length < 6) {
            return NextResponse.json({ 
                error: "Password must be at least 6 characters long" 
            }, { status: 400 });
        }

        await connectDB();
        
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return NextResponse.json({ 
                error: "User with this email already exists" 
            }, { status: 400 });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);
        
        // Create new user with proper fields
        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            role: role === "admin" ? "patient" : role, // Prevent admin creation via signup
            isActive: true
        });

        await newUser.save();

        // Return success without password
        return NextResponse.json({ 
            message: "User created successfully",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
                isActive: newUser.isActive
            }
        }, { status: 201 });
        
    } catch (error: any) {
        console.error('Signup error:', error);
        return NextResponse.json({ 
            error: "Failed to create user. Please try again." 
        }, { status: 500 });
    }
}