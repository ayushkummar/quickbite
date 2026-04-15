import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
    },
    phoneNO: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ['customer', 'admin', 'deliveryboy'],
        default: 'customer',
        required: true,
    },

}
    
    ,{timestamps: true});

    const User = mongoose.model('User', userSchema);
    export default User;
