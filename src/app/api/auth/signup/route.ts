import { NextRequest, NextResponse} from 'next/server';
// import bcrypt from 'bcrypt';
// import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

export async function POST(req: NextRequest) {
    console.log("Signup API called ✅");
    // try{
    //     const {formData} = await req.json();
    //     console.log(formData);
    //     const {name, email, password} = formData;
    //     if(!name || !email || !password){
    //         return NextResponse.json({error: "Name, email and password are required"}, {status: 400});
    //     }
    //     // if(!/[a-z][@][a-z][.][a-z]/.test(email)){
    //     //     return NextResponse.json({error: "Invalid Email"}, {status: 400});
    //     // }
    //     const findUser = await prisma.user.findUnique({where:{email: email}});
    //     if(findUser){
    //         return NextResponse.json({error:"User already exists"}, {status: 400});
    //     }
    //     const hash = await bcrypt.hash( password, 10);
        
    //     const newUser = await prisma.user.create({ data: { name, email, password: hash}});

    //     if(!process.env.JWT_SECRET){
    //         return NextResponse.json({error: "JWT_SECRET is not configured"}, {status: 500});
    //     }

    //     const token  = jwt.sign({ id: newUser.id, email: newUser.email}, process.env.JWT_SECRET);

    //     const cookieStore = await cookies();
    //     cookieStore.set('auth-token', token,{});

    //     return NextResponse.json({message: "User Created Successfully."}, {status: 201});
    // }catch (err){
    //     return NextResponse.json({message: "An error occurred during signup"}, {status: 500});
    // }
}
