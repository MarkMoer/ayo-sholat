export const Quote = ({ text, author }) => {
  return (
    <blockquote className="my-10 px-4 py-6 border-l-2 border-gold-500 dark:border-gold-400 bg-ink-100 dark:bg-ink-900 rounded-r-xl">
      <p className="text-[15px] leading-6 text-ink-600 dark:text-ink-200">{text}</p>
      <footer className="mt-2 text-right text-sm leading-5 text-ink-500 dark:text-ink-300">~ {author} ~</footer>
    </blockquote>
  );
};
