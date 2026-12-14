
// waits for the page to load
document.addEventListener('DOMContentLoaded', () => {

    //recipe ID from the page URL
    const params = new URLSearchParams(window.location.search);
    const recipeID = params.get('id');

    // opens the edit recipe page
    document.getElementById('edit-recipe-button').addEventListener('click', () => {
        window.location.href = `/pages/edit-recipe.html?id=${recipeID}`;
    });

    // get the delete button
    const deleteButton = document.getElementById('delete-recipe-button');

    // makes sure the user wants to delete the recipe
    deleteButton.addEventListener('click', () => {

        // confirm before deleting
        const confirmDelete = confirm('Are you sure you want to delete this recipe?');

        if (!confirmDelete) {
            return;
        }

        // sends a request to delete the recipe
       fetch(`/api/recipes/${recipeID}`, {
    method: 'DELETE'
})
        .then(async response => {
            if (!response.ok) {
                const errorMessage = await response.text();
                throw new Error(errorMessage);
            }

            // goes to the My Recipes 
            window.location.href = '/pages/my-recipes.html';
        })
        .catch(error => {
            alert(error.message);
        });
    });

    // gets the favorite button
    const favoriteButton = document.getElementById('favorite-button');

    // checks if the recipe is already saved
    let isFavorite = false;

    fetch('/api/favorites')
        .then(response => response.json())
        .then(recipes => {
            isFavorite = recipes.some(recipe =>
                recipe.recipe_id == recipeID
            );

            // shows the right heart
            favoriteButton.textContent = isFavorite ? '♥' : '♡';
            favoriteButton.setAttribute('aria-pressed', isFavorite);
        })
        .catch(error => {
            console.log('Could not check favorites.');
        });

    // add and or removes a favorite recipe
    favoriteButton.addEventListener('click', () => {

        // chooses whether to add or remove the favorite
        const method = isFavorite ? 'DELETE' : 'POST';

        fetch(`/api/favorites/${recipeID}`, {
            method: method
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Could not update favorite.');
            }

            // updates the heart 
            isFavorite = !isFavorite;

            favoriteButton.textContent = isFavorite ? '♥' : '♡';
            favoriteButton.setAttribute('aria-pressed', isFavorite);
        })
        .catch(error => {
            alert(error.message);
        });
    });

    // sees if a recipe exists
    if (!recipeID) {
        document.getElementById('recipe-name').textContent = 'recipe not found';
        return;
    }

    // takes the recipe from the server 
    fetch(`/api/recipe/${recipeID}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Could not load recipe.');
            }
            return response.json();
        })
        .then(recipe => {

            // shows the recipe info
            document.getElementById('recipe-name').textContent = recipe.recipe_name;
            // shows the uploaded recipe photo
const recipeImage = document.getElementById('recipe-image');

if (recipe.recipe_image) {
    recipeImage.src = recipe.recipe_image;
} else {
    recipeImage.style.display = 'none';
}
            document.getElementById('meal-type').textContent = recipe.meal_type_name || '';
            document.getElementById('cuisine').textContent = recipe.cuisine_name || '';
            document.getElementById('cooking-time').textContent = recipe.cooking_time || '';
            document.getElementById('difficulty').textContent = recipe.difficulty || '';
            document.getElementById('servings').textContent = recipe.serving_size || '';

            // ingredients as checkboxes
            const ingredientsContainer = document.getElementById('ingredients');
            ingredientsContainer.innerHTML = '';

            const ingredientList = (recipe.ingredients || '').split('\n');

            ingredientList.forEach(ingredient => {
                if (ingredient.trim() !== '') {
                    const label = document.createElement('label');
                    const checkbox = document.createElement('input');

                    checkbox.type = 'checkbox';

                    label.appendChild(checkbox);
                    label.appendChild(document.createTextNode(ingredient));

                    ingredientsContainer.appendChild(label);
                    ingredientsContainer.appendChild(document.createElement('br'));
                }
            });

            //recipe instructions
            document.getElementById('instructions').textContent = recipe.instructions || '';
        })
        .catch(error => {
            document.getElementById('recipe-name').textContent = 'Error loading recipe';
            document.getElementById('instructions').textContent = error.message;
        });
});
