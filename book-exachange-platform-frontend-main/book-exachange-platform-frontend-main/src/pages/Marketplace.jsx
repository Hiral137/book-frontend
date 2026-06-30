import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBooks, aiSearchBooks, setFilters, clearFilters } from '../redux/slices/booksSlice';
import BookCard from '../components/BookCard';
import { BookGridSkeleton } from '../components/Skeleton';
import { miscAPI } from '../services/apiServices';
import { FaSearch, FaFilter, FaTimes } from 'react-icons/fa';

export default function Marketplace() {
  const dispatch = useDispatch();
  const { books, loading, pagination, filters, parsedQuery } = useSelector((s) => s.books);
  const [categories, setCategories] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [localFilters, setLocalFilters] = useState({});
  const [page, setPage] = useState(1);
  const [aiMode, setAiMode] = useState(false);

  useEffect(() => {
    Promise.all([
      miscAPI.getCategories().then(({ data }) => setCategories(data.categories)),
      miscAPI.getColleges().then(({ data }) => setColleges(data.colleges)),
    ]).catch(() => {});
  }, []);

  const loadBooks = useCallback(() => {
    const params = { page, limit: 12, ...filters, ...localFilters };
    if (aiMode && searchQuery) {
      dispatch(aiSearchBooks({ q: searchQuery, ...params }));
    } else {
      if (searchQuery) params.search = searchQuery;
      dispatch(fetchBooks(params));
    }
  }, [dispatch, page, filters, localFilters, searchQuery, aiMode]);

  useEffect(() => { loadBooks(); }, [loadBooks]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    loadBooks();
  };

  const applyFilters = () => {
    dispatch(setFilters(localFilters));
    setPage(1);
    setShowFilters(false);
  };

  const resetFilters = () => {
    setLocalFilters({});
    dispatch(clearFilters());
    setSearchQuery('');
    setAiMode(false);
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Book Marketplace</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">Find affordable second-hand books from students near you</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 mb-8">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="input-field pl-10"
              placeholder={aiMode ? 'Try: "Cheap DBMS books under ₹300"' : 'Search by title, author, ISBN...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-primary">Search</button>
        </form>
        <div className="flex gap-2">
          <button
            onClick={() => setAiMode(!aiMode)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${aiMode ? 'bg-primary-600 text-white' : 'btn-secondary'}`}
          >
            AI Search
          </button>
          <button onClick={() => setShowFilters(!showFilters)} className="btn-secondary flex items-center gap-2">
            <FaFilter /> Filters
          </button>
        </div>
      </div>

      {parsedQuery && aiMode && (
        <div className="mb-4 p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg text-sm">
          <strong>AI parsed:</strong> {JSON.stringify(parsedQuery.parsedFilters)}
        </div>
      )}

      {showFilters && (
        <div className="card p-6 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="text-sm font-medium">Category</label>
            <select className="input-field mt-1" value={localFilters.category || ''} onChange={(e) => setLocalFilters({ ...localFilters, category: e.target.value })}>
              <option value="">All</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Condition</label>
            <select className="input-field mt-1" value={localFilters.condition || ''} onChange={(e) => setLocalFilters({ ...localFilters, condition: e.target.value })}>
              <option value="">All</option>
              {['new', 'like_new', 'good', 'fair', 'poor'].map((c) => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Min Price (₹)</label>
            <input type="number" className="input-field mt-1" value={localFilters.minPrice || ''} onChange={(e) => setLocalFilters({ ...localFilters, minPrice: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium">Max Price (₹)</label>
            <input type="number" className="input-field mt-1" value={localFilters.maxPrice || ''} onChange={(e) => setLocalFilters({ ...localFilters, maxPrice: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium">College</label>
            <select className="input-field mt-1" value={localFilters.college || ''} onChange={(e) => setLocalFilters({ ...localFilters, college: e.target.value })}>
              <option value="">All</option>
              {colleges.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Semester</label>
            <select className="input-field mt-1" value={localFilters.semester || ''} onChange={(e) => setLocalFilters({ ...localFilters, semester: e.target.value })}>
              <option value="">All</option>
              {[1,2,3,4,5,6,7,8].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">City</label>
            <input className="input-field mt-1" value={localFilters.city || ''} onChange={(e) => setLocalFilters({ ...localFilters, city: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium">Sort</label>
            <select className="input-field mt-1" value={localFilters.sort || ''} onChange={(e) => setLocalFilters({ ...localFilters, sort: e.target.value })}>
              <option value="">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
          <div className="sm:col-span-2 lg:col-span-4 flex gap-2">
            <button onClick={applyFilters} className="btn-primary">Apply Filters</button>
            <button onClick={resetFilters} className="btn-secondary flex items-center gap-1"><FaTimes /> Clear</button>
          </div>
        </div>
      )}

      {loading ? (
        <BookGridSkeleton />
      ) : books.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-500 text-lg">No books found. Try adjusting your filters.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {books.map((book) => <BookCard key={book._id} book={book} />)}
          </div>
          {pagination && pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <button disabled={!pagination.hasPrevPage} onClick={() => setPage(page - 1)} className="btn-secondary">Previous</button>
              <span className="px-4 py-2 text-sm">Page {pagination.page} of {pagination.totalPages}</span>
              <button disabled={!pagination.hasNextPage} onClick={() => setPage(page + 1)} className="btn-secondary">Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
