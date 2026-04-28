import React, { useState } from 'react';
import type { DirectoryListing } from '../../types';

interface DirectoryListingsPageProps {
  listings: DirectoryListing[];
}

export const DirectoryListingsPage: React.FC<DirectoryListingsPageProps> = ({ listings }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredListings = listings.filter(l => 
    l.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    l.search_term?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Directory Listings</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">View imported directory data</p>
        </div>
      </div>

      <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-slate-200 dark:border-dark-border p-6 mb-8">
        <input 
          type="text" 
          placeholder="Search listings..." 
          className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600 dark:text-white"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-slate-200 dark:border-dark-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                <th className="p-4 font-semibold text-slate-700 dark:text-slate-300">Pos</th>
                <th className="p-4 font-semibold text-slate-700 dark:text-slate-300">Title</th>
                <th className="p-4 font-semibold text-slate-700 dark:text-slate-300">Search Term</th>
                <th className="p-4 font-semibold text-slate-700 dark:text-slate-300">URL</th>
                <th className="p-4 font-semibold text-slate-700 dark:text-slate-300">Rating</th>
                <th className="p-4 font-semibold text-slate-700 dark:text-slate-300">Count</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {filteredListings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500 dark:text-slate-400">
                    No directory listings found. Import data to get started.
                  </td>
                </tr>
              ) : (
                filteredListings.map(listing => (
                  <tr key={listing.id} className="hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                    <td className="p-4 text-slate-800 dark:text-slate-200">{listing.position || '-'}</td>
                    <td className="p-4 font-medium text-slate-800 dark:text-slate-200">{listing.title || '-'}</td>
                    <td className="p-4 text-slate-600 dark:text-slate-400">{listing.search_term || '-'}</td>
                    <td className="p-4 text-sky-500 hover:underline max-w-[200px] truncate">
                      {listing.url ? <a href={listing.url} target="_blank" rel="noreferrer" title={listing.url}>{listing.url}</a> : '-'}
                    </td>
                    <td className="p-4 text-slate-800 dark:text-slate-200">{listing.rating || '-'}</td>
                    <td className="p-4 text-slate-800 dark:text-slate-200">{listing.rating_count || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
