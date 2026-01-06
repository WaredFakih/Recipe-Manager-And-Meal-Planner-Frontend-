import React, { createContext, useState, useContext, useEffect } from 'react';
import { recipeApi, mealPlanApi, shoppingListApi } from '../api/recipeApi';

const RecipeContext = createContext();

export const useRecipeContext = () => {
  const context = useContext(RecipeContext);
  if (!context) {
    throw new Error('useRecipeContext must be used within RecipeProvider');
  }
  return context;
};

export const RecipeProvider = ({ children }) => {
  const [state, setState] = useState({
    recipes: [],
    mealPlan: {},
    shoppingList: [],
    loading: false,
    error: null
  });

  // Fetch all data
  const fetchAllData = async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const [recipesData, mealPlanData, shoppingListData] = await Promise.all([
        recipeApi.getAll(),
        mealPlanApi.getAll(),
        shoppingListApi.getAll()
      ]);
      
      setState({
        recipes: recipesData,
        mealPlan: mealPlanData,
        shoppingList: shoppingListData,
        loading: false,
        error: null
      });
    } catch (err) {
      console.error('Error loading data:', err);
      
      if (err.response?.status === 401) {
        setState(prev => ({
          ...prev,
          error: 'Please login to access your recipes',
          loading: false
        }));
      } else {
        setState(prev => ({
          ...prev,
          error: 'Failed to load data from server.',
          loading: false
        }));
      }
    }
  };

  // Fetch data on mount
  useEffect(() => {
    fetchAllData();
  }, []);

  // Recipe actions
  const addRecipe = async (recipeData) => {
    try {
      const newRecipe = await recipeApi.create(recipeData);
      setState(prev => ({
        ...prev,
        recipes: [...prev.recipes, newRecipe]
      }));
      return newRecipe;
    } catch (err) {
      console.error('Error adding recipe:', err);
      throw err;
    }
  };

  const deleteRecipe = async (id) => {
    try {
      await recipeApi.delete(id);
      setState(prev => ({
        ...prev,
        recipes: prev.recipes.filter(recipe => recipe.id !== id)
      }));
    } catch (err) {
      console.error('Error deleting recipe:', err);
      throw err;
    }
  };

  // Meal plan actions
  const addToMealPlan = async (day, recipe) => {
    try {
      await mealPlanApi.add(day, recipe);
      setState(prev => ({
        ...prev,
        mealPlan: {
          ...prev.mealPlan,
          [day]: recipe
        }
      }));
    } catch (err) {
      console.error('Error adding to meal plan:', err);
      throw err;
    }
  };

  const removeFromMealPlan = async (key) => {
    try {
      await mealPlanApi.remove(key);
      const updatedMealPlan = { ...state.mealPlan };
      delete updatedMealPlan[key];
      setState(prev => ({
        ...prev,
        mealPlan: updatedMealPlan
      }));
    } catch (err) {
      console.error('Error removing from meal plan:', err);
      throw err;
    }
  };

  const clearMealPlan = async () => {
    try {
      await mealPlanApi.clearAll();
      setState(prev => ({
        ...prev,
        mealPlan: {}
      }));
    } catch (err) {
      console.error('Error clearing meal plan:', err);
      throw err;
    }
  };

  // Shopping list actions
  const generateShoppingList = async () => {
    try {
      const newShoppingList = await shoppingListApi.generate();
      setState(prev => ({
        ...prev,
        shoppingList: newShoppingList
      }));
      return newShoppingList;
    } catch (err) {
      console.error('Error generating shopping list:', err);
      throw err;
    }
  };

  const togglePurchased = async (id) => {
    try {
      const result = await shoppingListApi.togglePurchased(id);
      setState(prev => ({
        ...prev,
        shoppingList: prev.shoppingList.map(item => 
          item.id === id ? { ...item, is_checked: result.is_checked } : item
        )
      }));
    } catch (err) {
      console.error('Error toggling purchased status:', err);
      throw err;
    }
  };

  const clearPurchasedItems = async () => {
    try {
      await shoppingListApi.clearPurchased();
      setState(prev => ({
        ...prev,
        shoppingList: prev.shoppingList.filter(item => !item.is_checked)
      }));
    } catch (err) {
      console.error('Error clearing purchased items:', err);
      throw err;
    }
  };

  // Refresh data
  const refreshData = () => {
    fetchAllData();
  };

  const value = {
    state,
    dispatch: {
      addRecipe,
      deleteRecipe,
      addToMealPlan,
      removeFromMealPlan,
      clearMealPlan,
      generateShoppingList,
      togglePurchased,
      clearPurchasedItems,
      refreshData
    }
  };

  return (
    <RecipeContext.Provider value={value}>
      {children}
    </RecipeContext.Provider>
  );
};