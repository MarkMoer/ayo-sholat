export const Quote = ({ text, author }) => {
  return (
    <blockquote className="my-10 px-4 py-6 border-l-4 border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 rounded">
      <p className="italic text-slate-700 dark:text-slate-300">{text}</p>
      <footer className="mt-2 text-right text-slate-600 dark:text-slate-400">~ {author} ~</footer>
    </blockquote>
  );
};
