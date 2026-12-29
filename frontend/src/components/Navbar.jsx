import { FaBell, FaSearch, FaUserCircle } from "react-icons/fa";

function Navbar() {
  return (
    <div className="bg-white shadow-md rounded-xl p-4 flex justify-between items-center mb-6">
      <div className="flex items-center gap-3">
        <FaSearch className="text-gray-500" />
        <input
          type="text"
          placeholder="Search..."
          className="outline-none bg-transparent"
        />
      </div>

      <div className="flex items-center gap-6">
        <FaBell className="text-xl cursor-pointer text-gray-600" />
        <div className="flex items-center gap-3">
          <FaUserCircle className="text-3xl text-blue-600" />
          <div>
            <h2 className="font-semibold">Prarthana</h2>
            <p className="text-sm text-gray-500">Premium User</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Navbar;