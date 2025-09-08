export default function Home() {
  return (
    <div className="flex items-center justify-center h-screen flex-col bg-gray-50">
      <h1 className="text-4xl font-bold mb-6 text-purple-600">EventPulse 🎉</h1>
      <p className="text-lg mb-6 text-gray-700">Manage your events effortlessly</p>
      <div>
        <a
          href="/login"
          className="bg-green-500 text-white px-6 py-3 rounded mr-4 hover:bg-green-600 transition"
        >
          Login
        </a>
        <a
          href="/register"
          className="bg-blue-500 text-white px-6 py-3 rounded hover:bg-blue-600 transition"
        >
          Register
        </a>
      </div>
    </div>
  );
}
