import React from "react";

export const About: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">About Store Ratings</h1>
      <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-2xs space-y-4 text-gray-700 text-sm leading-relaxed">
        <p>
          Store Ratings is a full-stack web application designed for rating registered commercial stores on a scale from 1 to 5 stars.
        </p>
        <h2 className="text-lg font-semibold text-gray-900 pt-2">Key Features</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Role-based Authentication:</strong> Single login system serving System Administrators, Store Owners, and Normal Users.</li>
          <li><strong>Store Browsing & Ratings:</strong> Normal users can view stores, search by name or address, and submit/modify their star ratings.</li>
          <li><strong>Store Owner Analytics:</strong> Store owners view customer rating histories and overall store average ratings.</li>
          <li><strong>Admin Controls:</strong> Administrators manage user accounts, store registries, and system metrics with column sorting and filtering.</li>
        </ul>
      </div>
    </div>
  );
};

export default About;
