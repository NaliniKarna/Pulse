import { useEffect, useState } from "react";
import { fetchEvents, createEvent } from "../api";
import { FaMapMarkerAlt, FaCalendarAlt, FaEdit, FaTrash } from "react-icons/fa";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function Dashboard({ user }) {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", date: "", location: "" });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchEvents().then(setEvents);
  }, []);

  // Prepare chart data
  const upcomingEvents = events.filter(ev => new Date(ev.date) >= new Date());
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const eventsPerMonth = Array(12).fill(0);

  upcomingEvents.forEach(ev => {
    const month = new Date(ev.date).getMonth();
    eventsPerMonth[month]++;
  });

  const data = {
    labels: months,
    datasets: [
      {
        label: 'Upcoming Events',
        data: eventsPerMonth,
        backgroundColor: 'rgba(147, 51, 234, 0.7)',
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: { legend: { position: 'top' }, title: { display: true, text: 'Upcoming Events per Month' } },
  };

  // Handlers (create/edit/delete) remain the same
  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    if (editingId) {
      const res = await fetch(`http://localhost:5000/api/events/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      const updated = await res.json();
      setEvents(events.map(ev => ev._id === editingId ? updated : ev));
      setEditingId(null);
    } else {
      const newEvent = await createEvent(form, token);
      setEvents([...events, newEvent]);
    }
    setForm({ title: "", description: "", date: "", location: "" });
  };

  const handleEdit = (event) => {
    setForm({
      title: event.title,
      description: event.description,
      date: event.date.slice(0, 10),
      location: event.location
    });
    setEditingId(event._id);
  };

  const handleDelete = async (id) => {
    const token = localStorage.getItem("token");
    const res = await fetch(`http://localhost:5000/api/events/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setEvents(events.filter(ev => ev._id !== id));
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h2 className="text-3xl mb-6 font-bold text-purple-600">Welcome, {user?.name}</h2>
      <button onClick={() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
        }} 
        className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
      >
        Logout
      </button>
      {/* Event Form */}
      <form onSubmit={handleSubmit} className="mb-8 p-6 bg-white rounded-lg shadow-md flex flex-col gap-3">
        <input
          className="border p-3 w-full rounded"
          type="text"
          placeholder="Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <textarea
          className="border p-3 w-full rounded"
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <input
          className="border p-3 w-full rounded"
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
        />
        <input
          className="border p-3 w-full rounded"
          type="text"
          placeholder="Location"
          value={form.location}
          onChange={(e) => setForm({ ...form, location: e.target.value })}
        />
        <button className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-3 rounded transition">
          {editingId ? "Update Event" : "Add Event"}
        </button>
      </form>

      {/* Chart */}
      <div className="mb-8 bg-white p-6 rounded-lg shadow-md">
        <Bar data={data} options={options} />
      </div>

      {/* Event Cards */}
      <h3 className="text-2xl mb-4 font-semibold">All Events</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((ev) => (
          <div
            key={ev._id}
            className={`relative p-4 rounded-lg shadow-lg transition-transform transform hover:scale-105 hover:shadow-2xl
              ${new Date(ev.date) >= new Date() ? 'bg-green-50' : 'bg-gray-200'}`}
          >
            {/* Optional Badge */}
            <span className={`absolute top-2 left-2 px-2 py-1 text-xs font-semibold rounded 
              ${new Date(ev.date) >= new Date() ? 'bg-green-500 text-white' : 'bg-gray-600 text-white'}`}>
              {new Date(ev.date) >= new Date() ? 'Upcoming' : 'Past'}
            </span>
            
            <h4 className={`text-xl font-bold mb-2 ${new Date(ev.date) >= new Date() ? 'text-green-700' : 'text-gray-600'}`}>
              {ev.title}
            </h4>
            <p className="text-gray-700 mb-2">{ev.description}</p>
            <p className="flex items-center text-gray-600 mb-1">
              <FaCalendarAlt className="mr-2" /> {new Date(ev.date).toDateString()}
            </p>
            <p className="flex items-center text-gray-600 mb-2">
              <FaMapMarkerAlt className="mr-2" /> {ev.location}
            </p>
            
            <div className="absolute top-2 right-2 flex gap-2">
              <button
                onClick={() => handleEdit(ev)}
                className="bg-yellow-400 text-white p-1 rounded hover:bg-yellow-500 transition"
              ><FaEdit /></button>
              <button
                onClick={() => handleDelete(ev._id)}
                className="bg-red-500 text-white p-1 rounded hover:bg-red-600 transition"
              ><FaTrash /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
