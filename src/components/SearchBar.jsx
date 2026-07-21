import React from "react";
import { FaSearch } from "react-icons/fa";

function SearchBar({ searchQuery, setSearchQuery }) {
  return (
    <div className="w-full px-3 mt-2 overflow-visible">

      <form
        onSubmit={(e) => e.preventDefault()}
        className="flex items-center border border-gray-400 rounded-full bg-white w-full h-11 shadow-sm px-3"
        style={{
          overflow: "visible", // prevents clipping
          WebkitOverflowScrolling: "touch", // smoother scroll fix for Safari
        }}
      >
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search Products..."
          className="flex-grow bg-transparent border-none outline-none text-gray-700 px-2 text-sm placeholder-gray-500"
          style={{
            minWidth: 0, // key fix: stops input from expanding infinitely
          }}
        />

        {/* Force icon to always stay visible */}
        <div
          className="flex items-center justify-center flex-shrink-0 w-10 h-10"
          style={{ flexBasis: "40px" }}
        >
          <FaSearch className="text-gray-600 w-5 h-5" />
        </div>
      </form>
    </div>
  );
}

export default SearchBar;
