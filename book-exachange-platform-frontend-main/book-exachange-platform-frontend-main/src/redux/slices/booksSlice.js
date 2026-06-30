import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { booksAPI } from '../../services/apiServices';

export const fetchBooks = createAsyncThunk('books/fetchBooks', async (params, { rejectWithValue }) => {
  try {
    const { data } = await booksAPI.getAll(params);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const fetchBook = createAsyncThunk('books/fetchBook', async (id, { rejectWithValue }) => {
  try {
    const { data } = await booksAPI.getById(id);
    return data.book;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const aiSearchBooks = createAsyncThunk('books/aiSearch', async ({ q, ...params }, { rejectWithValue }) => {
  try {
    const { data } = await booksAPI.aiSearch(q, params);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

const booksSlice = createSlice({
  name: 'books',
  initialState: {
    books: [],
    currentBook: null,
    pagination: null,
    parsedQuery: null,
    filters: {},
    loading: false,
    error: null,
  },
  reducers: {
    setFilters: (state, action) => { state.filters = { ...state.filters, ...action.payload }; },
    clearFilters: (state) => { state.filters = {}; },
    clearCurrentBook: (state) => { state.currentBook = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBooks.pending, (state) => { state.loading = true; })
      .addCase(fetchBooks.fulfilled, (state, action) => {
        state.loading = false;
        state.books = action.payload.books;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchBooks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchBook.pending, (state) => { state.loading = true; })
      .addCase(fetchBook.fulfilled, (state, action) => {
        state.loading = false;
        state.currentBook = action.payload;
      })
      .addCase(aiSearchBooks.fulfilled, (state, action) => {
        state.loading = false;
        state.books = action.payload.books;
        state.pagination = action.payload.pagination;
        state.parsedQuery = action.payload.parsedQuery;
      });
  },
});

export const { setFilters, clearFilters, clearCurrentBook } = booksSlice.actions;
export default booksSlice.reducer;
