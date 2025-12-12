import { useState, useEffect } from 'react';
import { Search, Book, ChevronRight, Eye, Folder } from 'lucide-react';

export default function KnowledgeBase() {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
    fetchArticles();
  }, []);

  useEffect(() => {
    fetchArticles();
  }, [selectedCategory, searchTerm]);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/kb/categories');
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchArticles = async () => {
    try {
      setLoading(true);
      let url = '/api/kb?';
      if (selectedCategory) url += `category=${selectedCategory}&`;
      if (searchTerm) url += `search=${searchTerm}&`;
      
      const response = await fetch(url);
      const data = await response.json();
      setArticles(data);
    } catch (error) {
      console.error('Error fetching articles:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchArticle = async (id) => {
    try {
      const response = await fetch(`/api/kb/${id}`);
      const data = await response.json();
      setSelectedArticle(data);
    } catch (error) {
      console.error('Error fetching article:', error);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Vista de artículo individual
  if (selectedArticle) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => setSelectedArticle(null)}
          className="flex items-center gap-2 text-primary-400 hover:text-primary-300 transition-colors"
        >
          <ChevronRight className="w-4 h-4 rotate-180" />
          Volver a artículos
        </button>

        <div className="bg-dark-800 border border-dark-700 rounded-xl p-8">
          <div className="flex items-center gap-3 mb-4">
            <span className="px-3 py-1 bg-primary-600/20 text-primary-400 text-sm rounded-full">
              {selectedArticle.category}
            </span>
            <span className="flex items-center gap-1 text-dark-400 text-sm">
              <Eye className="w-4 h-4" />
              {selectedArticle.views} vistas
            </span>
          </div>

          <h1 className="text-3xl font-bold text-white mb-4">
            {selectedArticle.title}
          </h1>

          <p className="text-dark-400 text-sm mb-8">
            Publicado el {formatDate(selectedArticle.createdAt)}
          </p>

          <div className="prose prose-invert max-w-none">
            <div 
              className="text-dark-200 leading-relaxed whitespace-pre-wrap"
              dangerouslySetInnerHTML={{ __html: selectedArticle.content }}
            />
          </div>
        </div>
      </div>
    );
  }

  // Vista de lista de artículos
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white mb-2">
          Base de Conocimiento
        </h1>
        <p className="text-dark-400">
          Encuentra respuestas a preguntas frecuentes y guías de uso
        </p>
      </div>

      {/* Búsqueda */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
        <input
          type="text"
          placeholder="Buscar artículos..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-dark-800 border border-dark-700 rounded-xl pl-12 pr-4 py-3 text-white placeholder-dark-400 focus:border-primary-500 focus:outline-none transition-colors"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Categorías */}
        <div className="lg:col-span-1">
          <div className="bg-dark-800 border border-dark-700 rounded-xl p-4">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Folder className="w-5 h-5 text-primary-400" />
              Categorías
            </h2>
            
            <div className="space-y-2">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                  !selectedCategory
                    ? 'bg-primary-600/20 text-primary-400'
                    : 'text-dark-300 hover:bg-dark-700'
                }`}
              >
                Todas ({articles.length})
              </button>
              
              {categories.map((cat) => (
                <button
                  key={cat.name}
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                    selectedCategory === cat.name
                      ? 'bg-primary-600/20 text-primary-400'
                      : 'text-dark-300 hover:bg-dark-700'
                  }`}
                >
                  {cat.name} ({cat.count})
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Lista de artículos */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : articles.length === 0 ? (
            <div className="bg-dark-800 border border-dark-700 rounded-xl p-12 text-center">
              <Book className="w-16 h-16 text-dark-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">
                No hay artículos
              </h3>
              <p className="text-dark-400">
                {searchTerm
                  ? 'No se encontraron artículos con ese término'
                  : 'Aún no hay artículos publicados en esta categoría'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {articles.map((article) => (
                <button
                  key={article.id}
                  onClick={() => fetchArticle(article.id)}
                  className="w-full bg-dark-800 border border-dark-700 rounded-xl p-6 text-left hover:border-primary-500/50 transition-colors group"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="px-2 py-1 bg-dark-700 text-dark-300 text-xs rounded">
                          {article.category}
                        </span>
                      </div>
                      
                      <h3 className="text-lg font-semibold text-white group-hover:text-primary-400 transition-colors">
                        {article.title}
                      </h3>
                      
                      <div className="flex items-center gap-4 mt-3 text-sm text-dark-400">
                        <span className="flex items-center gap-1">
                          <Eye className="w-4 h-4" />
                          {article.views} vistas
                        </span>
                        <span>{formatDate(article.createdAt)}</span>
                      </div>
                    </div>
                    
                    <ChevronRight className="w-5 h-5 text-dark-500 group-hover:text-primary-400 transition-colors" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}