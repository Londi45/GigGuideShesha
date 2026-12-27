import React, { useEffect, useState } from 'react';
import styles from './admin.module.css';

export const PAGE_SIZE = 20;

/** What is typed, a moment after the typing stops, and how much of the list is shown. */
export const useSearch = () => {
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const [size, setSize] = useState(PAGE_SIZE);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(text.trim());
      setSize(PAGE_SIZE);
    }, 300);
    return () => clearTimeout(timer);
  }, [text]);

  return { text, setText, search, size, showFromStart: () => setSize(PAGE_SIZE), showMore: () => setSize(size + PAGE_SIZE) };
};

interface SearchFieldProps { label: string; value: string; onChange: (value: string) => void }

export const SearchField = ({ label, value, onChange }: SearchFieldProps) => (
  <input className={styles.search} type="search" aria-label={label} placeholder={label} maxLength={100} value={value} onChange={(e) => onChange(e.target.value)} />
);
