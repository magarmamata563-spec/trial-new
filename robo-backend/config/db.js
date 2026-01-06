import mongoose from 'mongoose';

const connectdb = async () => {
    try {
        await mongoose.connect("mongodb+srv://mamata:mangodb@cluster0.p9tmles.mongodb.net/?appName=Cluster0");
        console.log("MongoDB Connected");
    } catch (error) {
        console.error("Connection error", error);
    }
};

export default connectdb
