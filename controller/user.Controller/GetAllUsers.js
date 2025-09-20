import { User } from "../../models/User.js";

export const GetAllUsers = async (req, res) => {
  try {
    const users = await User.find({}, "email publicKey");

    return res.status(200).json({
      message: "Users fetched successfully",
      status: true,
      data: users,
    });
  } catch (error) {
    console.error("Error fetching users:", error.message);
    return res.status(500).json({
      message: "Server error while fetching users",
      status: false,
      data: [],
    });
  }
};
