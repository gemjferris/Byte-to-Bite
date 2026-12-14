
// waits for the page to load
document.addEventListener('DOMContentLoaded', () => {

    // gets the page elements
    const recipeContainer = document.getElementById('recipe-container');
    const filterButton = document.getElementById('filter-button');
    const filterPanel = document.getElementById('filter-panel');
    const mealFilterOptions = document.getElementById('meal-filter-options');
    const cuisineFilterOptions = document.getElementById('cuisine-filter-options');
    const sortFilter = document.getElementById('sort-filter');
    const searchInput = document.getElementById('search');
    const clearButton = document.getElementById('clear-filters');

    // stores all recipes
    let allRecipes = [];

    // opens and closes the filter panel
    filterButton.addEventListener('click', () => {
        if (filterPanel.style.display === 'none') {
            filterPanel.style.display = 'block';
        } else {
            filterPanel.style.display = 'none';
        }
    });

    // loads meal types and cuisines from MySQL
    fetch('/api/recipe-options')
        .then(response => response.json())
        .then(options => {

            //  meal type checkboxes
            options.mealTypes.forEach(meal => {
                mealFilterOptions.innerHTML += `
                    <label>
                        <input type="checkbox" name="meal-filter"
                        value="${meal.meal_type_name}">
                        ${meal.meal_type_name}
                    </label>
                `;
            });

            //  cuisine checkboxes
            options.cuisines.forEach(cuisine => {
                cuisineFilterOptions.innerHTML += `
                    <label>
                        <input type="checkbox" name="cuisine-filter"
                        value="${cuisine.cuisine_name}">
                        ${cuisine.cuisine_name}
                    </label>
                `;
            });

        })
        .catch(error => {
            console.log('Error loading filter options:', error);
        });

    //  the user's recipes
    function loadRecipes() {
        fetch('/api/my-recipes')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Could not load recipes.');
                }
                return response.json();
            })
            .then(recipes => {
                allRecipes = recipes;
                displayRecipes();
            })
            .catch(error => {
                console.log('Error loading recipes:', error);
                recipeContainer.innerHTML = '<p>Could not load recipes.</p>';
            });
    }

    // shows recipes based on the selected filters
    function displayRecipes() {

        //  selected meal types
        const selectedMeals = Array.from(
            document.querySelectorAll('input[name="meal-filter"]:checked')
        ).map(input => input.value);

        //  selected cuisines
        const selectedCuisines = Array.from(
            document.querySelectorAll('input[name="cuisine-filter"]:checked')
        ).map(input => input.value);

        //  selected difficulties
        const selectedDifficulties = Array.from(
            document.querySelectorAll('input[name="difficulty-filter"]:checked')
        ).map(input => input.value);

        //  the search text
        const searchText = searchInput.value.toLowerCase();

        // filters the recipes
        let filteredRecipes = allRecipes.filter(recipe => {

            const matchesMeal = selectedMeals.length === 0 ||
                selectedMeals.includes(recipe.meal_type_name);

            const matchesCuisine = selectedCuisines.length === 0 ||
                selectedCuisines.includes(recipe.cuisine_name);

            const matchesDifficulty = selectedDifficulties.length === 0 ||
                selectedDifficulties.includes(recipe.difficulty);

            const matchesSearch = recipe.recipe_name.toLowerCase()
                .includes(searchText);

            return matchesMeal && matchesCuisine &&
                matchesDifficulty && matchesSearch;
        });

        // sorts the recipes
        if (sortFilter.value === 'az') {
            filteredRecipes.sort((a, b) =>
                a.recipe_name.localeCompare(b.recipe_name)
            );
        }

        if (sortFilter.value === 'za') {
            filteredRecipes.sort((a, b) =>
                b.recipe_name.localeCompare(a.recipe_name)
            );
        }

        if (sortFilter.value === 'newest') {
            filteredRecipes.sort((a, b) => b.recipe_id - a.recipe_id);
        }

        if (sortFilter.value === 'oldest') {
            filteredRecipes.sort((a, b) => a.recipe_id - b.recipe_id);
        }

        // clears the recipe 
        recipeContainer.innerHTML = '';

        // shows a message if no recipes match
        if (filteredRecipes.length === 0) {
            recipeContainer.innerHTML = '<p>No recipes found.</p>';
            return;
        }

        // adds  a card for each recipe
        filteredRecipes.forEach(recipe => {
            const recipeCard = document.createElement('div');

            recipeCard.classList.add('recipe-card');

            recipeCard.innerHTML = `
             ${recipe.recipe_image ? `
        <img 
            src="${recipe.recipe_image}" 
            alt="${recipe.recipe_name}"
            class="recipe-card-image"
        >
    ` : ''}
                <h3>${recipe.recipe_name}</h3>
                <p>Meal Type: ${recipe.meal_type_name}</p>
                <p>Cuisine: ${recipe.cuisine_name}</p>
                <p>Difficulty: ${recipe.difficulty}</p>
            `;

            //  the recipe clickable
            recipeCard.style.cursor = 'pointer';

            recipeCard.addEventListener('click', () => {
                window.location.href =
                    `/pages/recipe-details.html?id=${recipe.recipe_id}`;
            });

            recipeContainer.appendChild(recipeCard);
        });
    }

    //  recipes when a filter changes
    filterPanel.addEventListener('change', displayRecipes);

    // shows recipes when  searches
    searchInput.addEventListener('input', displayRecipes);

    // clears all filters
    clearButton.addEventListener('click', () => {
        document.querySelectorAll('#filter-panel input[type="checkbox"]')
            .forEach(input => input.checked = false);

        sortFilter.value = '';
        displayRecipes();
    });

    // loads the selected sort option
    sortFilter.addEventListener('change', displayRecipes);

    // loads the recipes
    loadRecipes();
});
