export default function Header({ title }) {
  return (
    <div className="bg-white border-b border-slate-200 px-6 py-4">
      <h1 className="text-2xl font-bold text-slate-800">{title}</h1>
    </div>
  );
}