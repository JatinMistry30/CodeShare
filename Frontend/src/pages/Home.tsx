import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { sessionActions } from "../redux/slices/sessionSlice";
import axios from "axios";
export const Home = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [username, setUsername] = useState("");
  const [joinCode, setJoinCode] = useState("");

  // Generate userId
  const generateUserId = () => {
    return "user_" + Math.random().toString(36).substr(2, 9);
  };

  const handleCreate = async () => {
    try {
      const userId = generateUserId();

      // Save to local Storage
      localStorage.setItem("userId", userId);

      // Dispatch to redux
      dispatch(
        sessionActions.setSession({
          roomId: "will-be-generated",
          userId,
          username: username || "Anonymous",
        })
      );

      // create session on backend
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/sessions/create`,
        { userId, username },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const data = response.data;
      const roomId = data.roomId;

      //Update Redux with actual roomId
      dispatch(
        sessionActions.setSession({
          roomId,
          userId,
          username: username || "Anonymous",
        })
      );

      //  Navigate to editor
      navigate(`/editor/${roomId}`);
    } catch (error) {
      console.error("Error Creating sessions:", error);
      alert("Failed to create session");
    }
  };
  const handleJoin = () => {
    if (!joinCode.trim()) {
      alert("Please enter a room code");
      return;
    }

    const userId = localStorage.getItem("userId") || generateUserId();
    localStorage.setItem("userId", userId);

    dispatch(
      sessionActions.setSession({
        roomId: joinCode,
        userId,
        username: username || "Anonymous",
      })
    );

    navigate(`/editor/${joinCode}`);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900">
      <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-96">
        <h1 className="text-4xl font-bold text-white mb-8 text-center">
          CodeShare
        </h1>

        {/* Name Input */}

        <div className="mb-6">
          <input
            type="text"
            placeholder="Enter your name"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-4 py-3 mb-4 bg-gray-700 text-white rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Create Session */}
        <div className="mb-6">
          <button
            onClick={handleCreate}
            className="w-full px-4 py-3 bg-blue-600 text-white font-semibold rounded hover:bg-blue-700 transition"
          >
            Create New Session
          </button>
        </div>

        {/* Divider */}
        <div className="flex items-center my-6">
          <div className="flex-1 h-px bg-gray-600"></div>
          <span className="px-4 text-gray-400">OR</span>
          <div className="flex-1 h-px bg-gray-600"></div>
        </div>

        {/* Join Session */}
        <div>
          <input
            type="text"
            placeholder="Enter room code"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
            className="w-full px-4 py-3 mb-4 bg-gray-700 text-white rounded focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          <button
            onClick={handleJoin}
            className="w-full px-4 py-3 bg-green-600 text-white font-semibold rounded hover:bg-green-700 transition"
          >
            Join Session
          </button>
        </div>
      </div>
    </div>
  );
};
