import React from 'react';
import HomePage from './pages/HomePage';

function App() {
  return (
    <div className="font-sans">
      <nav className="p-6 flex justify-between items-center bg-white shadow-sm sticky top-0 z-10">
        <div className="text-2xl font-black text-primary uppercase tracking-tight">Deepseek Academy</div>
        <div className="space-x-6 font-medium text-slate-600">
          <a href="#catalog" className="hover:text-primary">Каталог</a>
          <a href="#orders" className="hover:text-primary">Мои заказы</a>
          <button className="bg-dark text-white px-5 py-2 rounded-lg hover:bg-slate-800 transition">Войти</button>
        </div>
      </nav>
      <HomePage />
    </div>
  );
}

export default App;