// waits for the page to load
document.addEventListener('DOMContentLoaded', () =>{
    //gets the favorite recipes from the server
    fetch('/api/favorites')
    .then(response => {
        if (!response.ok) {
            throw new Error('Could not load favorite recipes.');
        }
        return response.json();
    })
    .then(recipes => {
            // find the area where recipes will appear
            const recipeContainer = document.getElementById('recipe-container');

            // checks if there are no favorite recipes
            if (recipes.length === 0) {
                recipeContainer.textContent = 'You have no favorite recipes yet';
                return;
            }

            // displays each favorite recipe
            recipes.forEach(recipe => {
                const recipeCard = document.createElement('div');
                recipeCard.classList.add('recipe-card');

                const recipeName = document.createElement('h3');
                recipeName.textContent = recipe.recipe_name;
                recipeCard.appendChild(recipeName);

                // opens the recipe details page
                recipeCard.addEventListener('click', () => {
                    window.location.href = `/pages/recipe-details.html?id=${recipe.recipe_id}`;
                });

                recipeContainer.appendChild(recipeCard);
            });
        })
        .catch(error => {
            document.getElementById('recipe-container').textContent =
                'Could not load your favorite recipes.';
        });
});
