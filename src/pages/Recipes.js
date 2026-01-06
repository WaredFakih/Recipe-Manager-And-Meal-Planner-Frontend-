import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useRecipeContext } from '../context/RecipeContext';
import { Search, Trash2, Clock, Users } from 'lucide-react';

const Recipes = () => {
  const { state, dispatch } = useRecipeContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [deletingId, setDeletingId] = useState(null);

  // Extract unique categories from recipes
  const categories = ['all', ...new Set(state.recipes.map(recipe => recipe.category).filter(Boolean))];

  // Filter recipes based on search and category
  const filteredRecipes = state.recipes.filter(recipe => {
    const matchesSearch = recipe.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      recipe.ingredients.some(ing => 
        ing.name.toLowerCase().includes(searchTerm.toLowerCase())
      );

    const matchesCategory = filterCategory === 'all' || recipe.category === filterCategory;

    return matchesSearch && matchesCategory;
  });

  const handleDeleteRecipe = async (recipeId) => {
    if (window.confirm('Are you sure you want to delete this recipe?')) {
      setDeletingId(recipeId);
      try {
        await dispatch.deleteRecipe(recipeId);
        alert('Recipe deleted successfully!');
      } catch (error) {
        alert('Failed to delete recipe. Please try again.');
      } finally {
        setDeletingId(null);
      }
    }
  };

  if (state.loading && state.recipes.length === 0) {
    return (
      <div className="page-container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading recipes...</p>
        </div>
      </div>
    );
  }

  if (state.error && state.recipes.length === 0) {
    return (
      <div className="page-container">
        <div className="error-state">
          <h3>Error Loading Data</h3>
          <p>{state.error}</p>
          <button onClick={dispatch.refreshData} className="btn btn-primary">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">My Recipe Collection</h1>
        <p className="page-subtitle">Manage and organize all your favorite recipes</p>
      </div>

      {/* Search and Filter Controls */}
      <div className="controls-section">
        <div className="search-box">
          <Search className="search-icon" size={20}/>
          <input
            type="text"
            placeholder="Search recipes or ingredients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="filter-controls">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="filter-select"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Recipe Grid */}
      {filteredRecipes.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">💤</div>
          <h3>No recipes found</h3>
          <p>Try adjusting your search or add a new recipe</p>
          <Link to="/add-recipe" className="btn btn-primary">
            Add Your First Recipe
          </Link>
        </div>
      ) : (
        <div className="recipes-grid">
          {filteredRecipes.map(recipe => (
            <div key={recipe.id} className="recipe-card">
              {recipe.image && (
                <div className="recipe-image">
                  <img src={recipe.image} alt={recipe.name} />
                </div>
              )}
              
              <div className="recipe-content">
                <div className="recipe-header">
                  <h3 className="recipe-title">{recipe.name}</h3>
                  <button
                    onClick={() => handleDeleteRecipe(recipe.id)}
                    className="delete-btn"
                    aria-label={`Delete ${recipe.name}`}
                    disabled={deletingId === recipe.id}
                  >
                    {deletingId === recipe.id ? (
                      <div className="small-spinner"></div>
                    ) : (
                      <Trash2 size={16}/>
                    )}
                  </button>
                </div>
                
                <p className="recipe-description">{recipe.description}</p>
                
                <div className="recipe-meta">
                  <span className="meta-item">
                    <Clock size={16}/>
                    {recipe.prepTime} min
                  </span>
                  <span className="meta-item">
                    <Users size={16}/>
                    {recipe.servings} servings
                  </span>
                  {recipe.category && (
                    <span className="recipe-category">{recipe.category}</span>
                  )}
                </div>
                
                <div className="recipe-actions">
                  <Link
                    to={`/recipes/${recipe.id}`}
                    className="btn btn-outline"
                  >
                    View Recipe
                  </Link>
                  <button className="btn btn-secondary">
                    Add to Plan
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Recipes;