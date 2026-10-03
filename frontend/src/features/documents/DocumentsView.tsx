import React, { useState, useEffect } from 'react';
import { FolderLock, File, Download, Search } from 'lucide-react';
import { academicService } from '../../services/academic.service';
import type { DocumentMetadata } from '../../types/academic.types';
import { EmptyState } from '../../components/common/EmptyState';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';

export const DocumentsView: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentMetadata[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchDocs = async () => {
      setLoading(true);
      try {
        const params: any = { page: 0, size: 50 };
        if (selectedCategory !== 'ALL') params.category = selectedCategory;
        if (searchQuery) params.search = searchQuery;
        const data = await academicService.getDocuments(params);
        if (data && data.content) {
          setDocuments(data.content);
        }
      } catch (err) {
        console.error('Failed to load documents', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDocs();
  }, [selectedCategory]);

  const filteredDocs = documents.filter((doc) =>
    searchQuery
      ? doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.fileName.toLowerCase().includes(searchQuery.toLowerCase())
      : true
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
            <FolderLock className="w-5 h-5 text-indigo-400" />
            Institutional Document Library & Course Repositories
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Access course syllabi, lecture notes, official circulars, and departmental forms.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {['ALL', 'SYLLABUS', 'NOTES', 'CIRCULAR', 'FORM'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'text-slate-400 hover:text-white bg-slate-950/60 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search documents..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Documents Grid */}
      {loading ? (
        <CardSkeleton count={3} />
      ) : filteredDocs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg flex flex-col justify-between space-y-4 hover:border-slate-700 transition"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono">
                    {doc.category}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">
                    {(doc.fileSize / 1024).toFixed(0)} KB
                  </span>
                </div>

                <div className="flex items-start gap-3 pt-1">
                  <div className="w-9 h-9 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-indigo-400 shrink-0">
                    <File className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white line-clamp-1">{doc.title}</h3>
                    <p className="text-[11px] text-slate-400 font-mono truncate max-w-[200px]">
                      {doc.fileName}
                    </p>
                  </div>
                </div>

                {doc.description && (
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {doc.description}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-500">
                <span className="font-mono text-[10px]">
                  {new Date(doc.createdAt).toLocaleDateString()}
                </span>
                <a
                  href={doc.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition flex items-center gap-1.5 shadow-md shadow-indigo-600/20"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No Documents Found"
          description="There are currently no uploaded course materials or institutional documents matching your filter."
        />
      )}
    </div>
  );
};
