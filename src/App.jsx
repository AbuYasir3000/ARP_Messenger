import { useEffect, useState } from "react";

export default function ARPMessagingUI() {

  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [input, setInput] = useState("");
  const [username, setUsername] = useState("");
  const [connected, setConnected] = useState(false);

  // YOUR WINDOWS HOST IP
  const SERVER = "http://192.168.0.101:5000";

  // AUTO REFRESH
  useEffect(() => {

    const interval = setInterval(() => {

      // GET MESSAGES
      fetch(`${SERVER}/messages`)
        .then((res) => res.json())
        .then((data) => {
          setMessages(data);
        });

      // GET USERS
      fetch(`${SERVER}/users`)
        .then((res) => res.json())
        .then((data) => {
          setUsers(data);
        });

    }, 1000);

    return () => clearInterval(interval);

  }, []);

  // REGISTER USER
  const registerUser = async () => {

    if (!username.trim()) return;

    await fetch(`${SERVER}/register`, {

      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        username: username
      }),
    });

    setConnected(true);
  };

  // SEND MESSAGE
  const sendMessage = async () => {

    if (!input.trim()) return;
    if (!username.trim()) return;
    if (!connected) return;

    await fetch(`${SERVER}/send`, {

      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        sender: username,
        text: input,
      }),
    });

    setInput("");
  };

  return (
    <div className="min-h-screen bg-black text-green-400 p-6 font-mono">

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">

        {/* USERS PANEL */}
        <div className="bg-zinc-900 border border-green-500 rounded-2xl p-4 shadow-lg">

          <h1 className="text-2xl font-bold mb-4 text-green-300">
            Connected Users
          </h1>

          <div className="space-y-3">

            {users.map((user, index) => (

              <div
                key={index}
                className="border border-green-700 rounded-xl p-3"
              >

                <p className="font-bold">
                  {user.username}
                </p>

                <p className="text-sm text-green-300 mt-1">
                  {user.ip}
                </p>

              </div>

            ))}

          </div>
        </div>

        {/* CHAT AREA */}
        <div className="lg:col-span-3 bg-zinc-900 border border-green-500 rounded-2xl shadow-lg flex flex-col h-[85vh]">

          {/* HEADER */}
          <div className="border-b border-green-700 p-4 flex justify-between items-center">

            <div>
              <h2 className="text-xl font-bold">
                Secure LAN Messenger
              </h2>

              <p className="text-sm text-green-300">
                LAN Communication Active
              </p>
            </div>

            <div className="flex gap-2">

              <span className="bg-green-500 text-black px-3 py-1 rounded-full text-sm font-bold">
                AES-256
              </span>

              <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                TLS Active
              </span>

            </div>
          </div>

          {/* USERNAME */}
          <div className="p-4 border-b border-green-700 flex gap-3">

            <input
              type="text"
              placeholder="Enter username..."
              value={username}
              disabled={connected}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  registerUser();
                }
              }}
              className="flex-1 bg-black border border-green-700 rounded-xl px-4 py-3 outline-none focus:border-green-400 disabled:opacity-50"
            />

            <button
              onClick={registerUser}
              disabled={connected}
              className="bg-green-500 text-black font-bold px-6 rounded-xl disabled:opacity-50"
            >
              {connected ? "Connected" : "Connect"}
            </button>

          </div>

          {/* MESSAGES */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">

            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${
                  msg.sender === username
                    ? "justify-end"
                    : "justify-start"
                }`}
              >

                <div
                  className={`max-w-md px-4 py-3 rounded-2xl ${
                    msg.sender === username
                      ? "bg-green-500 text-black"
                      : "bg-zinc-800 border border-green-700"
                  }`}
                >

                  <p className="font-bold text-sm mb-1">
                    {msg.sender}
                  </p>

                  <p>{msg.text}</p>

                </div>
              </div>
            ))}

          </div>

          {/* INPUT */}
          <div className="border-t border-green-700 p-4 flex gap-3">

            <input
              type="text"
              placeholder="Enter encrypted message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  sendMessage();
                }
              }}
              className="flex-1 bg-black border border-green-700 rounded-xl px-4 py-3 outline-none focus:border-green-400"
            />

            <button
              onClick={sendMessage}
              className="bg-green-500 text-black font-bold px-6 rounded-xl hover:scale-105 transition"
            >
              Send
            </button>

          </div>
        </div>
      </div>
    </div>
  );
}