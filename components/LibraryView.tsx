import React, { useEffect, useState } from 'react';
import { LayoutGrid, Sparkles, ChevronDown, ListFilter, Download, Trash2 } from 'lucide-react';
import { useFirebase } from './FirebaseProvider';
import { db } from '../firebase';
import { collection, query, where, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';

interface Thumbnail {
  id: string;
  imageUrl: string;
  prompt: string;
  createdAt: any;
}

export default function LibraryView({ onNavigate }: { onNavigate: (view: string) => void }) {
  const { user } = useFirebase();
  const [thumbnails, setThumbnails] = useState<Thumbnail[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setThumbnails([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'thumbnails'),
      where('uid', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedThumbnails: Thumbnail[] = [];
      snapshot.forEach((doc) => {
        fetchedThumbnails.push({ id: doc.id, ...doc.data() } as Thumbnail);
      });
      setThumbnails(fetchedThumbnails);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching thumbnails:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'thumbnails', id));
    } catch (error) {
      console.error("Error deleting thumbnail:", error);
    }
  };

  const handleDownload = (imageUrl: string) => {
    const a = document.createElement('a');
    a.href = imageUrl;
    a.download = 'thumbnail.png';
    a.click();
  };

  return (
    <div className="flex flex-col h-full">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-2xl font-bold text-white">Your Creations</h2>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1a1124] border border-[#3b2854] text-purple-400 text-sm font-medium hover:bg-[#251833] transition-colors">
              Platform: All
              <ChevronDown className="w-4 h-4" />
            </button>
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1a1124] border border-[#3b2854] text-purple-400 text-sm font-medium hover:bg-[#251833] transition-colors">
              Latest First
              <ListFilter className="w-4 h-4" />
            </button>
          </div>
        </div>
        <p className="text-gray-400">Manage, edit and download your generated content</p>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
        </div>
      ) : thumbnails.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {thumbnails.map((thumbnail) => (
            <div key={thumbnail.id} className="bg-[#150a1d] border border-[#2a1b3d] rounded-2xl overflow-hidden group">
              <div className="aspect-video relative overflow-hidden bg-[#1a1124]">
                <img src={thumbnail.imageUrl} alt={thumbnail.prompt} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                  <button onClick={() => handleDownload(thumbnail.imageUrl)} className="p-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition-colors">
                    <Download className="w-5 h-5" />
                  </button>
                  <button onClick={() => handleDelete(thumbnail.id)} className="p-2 bg-red-500/20 hover:bg-red-500 text-red-400 hover:text-white rounded-lg transition-colors">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="p-4">
                <p className="text-sm text-gray-300 line-clamp-2" title={thumbnail.prompt}>
                  {thumbnail.prompt}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  {thumbnail.createdAt?.toDate().toLocaleDateString() || 'Just now'}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex-1 bg-[#150a1d] border border-[#2a1b3d] rounded-2xl flex flex-col items-center justify-center p-8 text-center shadow-lg relative overflow-hidden">
          <div className="w-16 h-16 rounded-full bg-[#1a1124] border border-[#3b2854] flex items-center justify-center mb-6">
            <LayoutGrid className="w-6 h-6 text-purple-500/50" />
          </div>
          <h3 className="text-xl font-bold text-white mb-3">Not found</h3>
          <p className="text-gray-400 max-w-sm mb-8 leading-relaxed">
            You haven't generated any thumbnails yet. Create your first one to see it here!
          </p>
          <button 
            onClick={() => onNavigate('generator')}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#b026ff] to-[#8b26ff] text-white font-semibold flex items-center gap-2 hover:opacity-90 transition-opacity shadow-[0_4px_20px_rgba(176,38,255,0.3)]"
          >
            <Sparkles className="w-5 h-5" />
            Go to Generator
          </button>
        </div>
      )}
    </div>
  );
}
