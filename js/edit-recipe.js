
 // get the recipe ID
const urlParams = new URLSearchParams(window.location.search);
const recipeID = urlParams.get('id');

// wait for everything to load
document.addEventListener('DOMContentLoaded', () => {

// get the checkboxes and ingredient section
    const mealTypeOptions = document.getElementById('meal-type-options');
    const cuisineOptions = document.getElementById('cuisine-options');

    // finds the ingredient section and buttons
    const ingredientContainer = document.getElementById('ingredient-container');
    const addIngredientButton = document.getElementById('add-ingredient');

    // checks if a recipe ID was provided
    if (!recipeID) {
        alert('No recipe was selected.');
        return;
    }

    // gets MT and cuisines
    fetch('/api/recipe-options')
        .then(response => {
            if (!response.ok) {
                throw new Error('Could not load recipe options');
            }
            return response.json();
        })
        .then(data => {
            // adds meal types to the dropdown
            data.mealTypes.forEach(meal => {
                 const label = document.createElement('label');
                 const checkbox = document.createElement('input');
                 checkbox.type = 'checkbox';
                 checkbox.name = 'meal-type';
                  checkbox.value = meal.meal_type_id;

                  label.appendChild(checkbox);
                  label.appendChild(document.createTextNode(meal.meal_type_name));

                  mealTypeOptions.appendChild(label);
});
        // creates cuisine checkboxes
        data.cuisines.forEach(cuisine => {
            const label = document.createElement('label');
            const checkbox = document.createElement('input');

            checkbox.type = 'checkbox';
             checkbox.name = 'cuisine';
            checkbox.value = cuisine.cuisine_id;

            label.appendChild(checkbox);
             label.appendChild(document.createTextNode(cuisine.cuisine_name));

                 cuisineOptions.appendChild(label);
            });

            // loads the existing recipe
            return fetch(`/api/recipe/${recipeID}`);
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Could not load recipe');
            }
            return response.json();
        })
        .then(recipe => {

            // fills in the recipe details
            document.getElementById('recipe-title').value = recipe.recipe_name;
            document.getElementById('estimate-time').value = recipe.cooking_time;
            document.getElementById('difficulty').value = recipe.difficulty || '';
            document.getElementById('serving-size').value = recipe.serving_size;
            document.getElementById('instructions').value = recipe.instructions;

// checks the saved MT and cuisines
document.querySelectorAll('input[name="meal-type"]').forEach(checkbox => {
    checkbox.checked = recipe.meal_type_ids.some(id =>
        String(id) === checkbox.value
    );
});

// checks the saved cuisines
document.querySelectorAll('input[name="cuisine"]').forEach(checkbox => {
    checkbox.checked = recipe.cuisine_ids.some(id =>
        String(id) === checkbox.value
    );
});

            // removes the ingredient 
            ingredientContainer.innerHTML = '';

            // splits the saved ingredients into separate rows
            const ingredients = recipe.ingredients.split('\n');

            ingredients.forEach(ingredient => {

                if (ingredient.trim() === '') {
                    return;
                }

                // adds a new ingredient row
                const newRow = document.createElement('div');
                newRow.className = 'ingredient-row';

                // puts the saved ingredient into the row
                newRow.innerHTML = `
                    <input type="text" name="amount[]" placeholder="Amount">

                    <select name="measurement[]" class="measurement-select">
                        <option value="">Measurement</option>
                        <option value="cup">Cup</option>
                        <option value="tablespoon">Tablespoon</option>
                        <option value="teaspoon">Teaspoon</option>
                        <option value="ounce">Ounce</option>
                        <option value="pound">Pound</option>
                        <option value="gram">Gram</option>
                        <option value="liter">Liter</option>
                        <option value="pinch">Pinch</option>
                        <option value="other">Other</option>
                    </select>

                    <input type="text" name="other-measurement[]"
                        class="other-measurement"
                        placeholder="Enter measurement"
                        style="display: none;">

                    <input type="text" name="ingredient-name[]"
                        placeholder="Name of ingredient">

                    <button type="button" class="delete-button">Delete</button>
                `;

                const parts = ingredient.trim().split(' ');

                // puts the ingredient information
                newRow.querySelector('input[name="amount[]"]').value = parts[0] || '';

                const measurementSelect = newRow.querySelector('.measurement-select');
                const otherMeasurement = newRow.querySelector('.other-measurement');

                const measurement = parts[1] || '';

                const standardMeasurements = [
                    'cup', 'tablespoon', 'teaspoon', 'ounce',
                    'pound', 'gram', 'liter', 'pinch'
                ];

                if (standardMeasurements.includes(measurement.toLowerCase())) {
                    measurementSelect.value = measurement.toLowerCase();
                } else if (measurement !== '') {
                    measurementSelect.value = 'other';
                    otherMeasurement.value = measurement;
                    otherMeasurement.style.display = 'block';
                }

                newRow.querySelector('input[name="ingredient-name[]"]').value =
                    parts.slice(2).join(' ');

                ingredientContainer.appendChild(newRow);
            });

            // adds an ingredient
            if (ingredientContainer.children.length === 0) {
                addIngredientButton.click();
            }

        })
        .catch(error => {
            console.log('Error loading recipe:', error);
            alert('Could not load this recipe.');
        });

 // adds another ingredient row
addIngredientButton.addEventListener('click', () => {

    const newRow = document.createElement('div');
    newRow.className = 'ingredient-row';

    newRow.innerHTML = `
        <input type="text" name="amount[]" placeholder="Amount">

        <select name="measurement[]" class="measurement-select">
            <option value="">Measurement</option>
            <option value="cup">Cup</option>
            <option value="tablespoon">Tablespoon</option>
            <option value="teaspoon">Teaspoon</option>
            <option value="ounce">Ounce</option>
            <option value="pound">Pound</option>
            <option value="gram">Gram</option>
            <option value="liter">Liter</option>
            <option value="pinch">Pinch</option>
            <option value="other">Other</option>
        </select>

        <input type="text" name="other-measurement[]"
            class="other-measurement"
            placeholder="Enter measurement"
            style="display: none;">

        <input type="text" name="ingredient-name[]"
            placeholder="Name of ingredient">

        <button type="button" class="delete-button">Delete</button>
    `;

    ingredientContainer.appendChild(newRow);
});

    // deletes an ingredient row
    ingredientContainer.addEventListener('click', (event) => {

        if (event.target.classList.contains('delete-button')) {

            const rows = ingredientContainer.querySelectorAll('.ingredient-row');

            if (rows.length > 1) {
                event.target.closest('.ingredient-row').remove();
            } else {
                rows[0].querySelectorAll('input').forEach(input => {
                    input.value = '';
                });

                rows[0].querySelectorAll('select').forEach(select => {
                    select.selectedIndex = 0;
                });

                rows[0].querySelector('.other-measurement').style.display = 'none';
            }
        }
    });

    // shows the typed in box when Other is selected
    ingredientContainer.addEventListener('change', (event) => {

        if (event.target.classList.contains('measurement-select')) {

            const row = event.target.closest('.ingredient-row');
            const otherInput = row.querySelector('.other-measurement');

            if (event.target.value === 'other') {
                otherInput.style.display = 'block';
            } else {
                otherInput.style.display = 'none';
                otherInput.value = '';
            }
        }
    });

    // saves the edited recipe
    document.getElementById('edit-recipe-form').addEventListener('submit', (event) => {
        event.preventDefault();

        const formData = new FormData(event.target);

        fetch(`/edit-recipe/${recipeID}`, {
            method: 'POST',
            credentials: 'same-origin',
            body: new URLSearchParams(formData)
        })
        .then(response => {
            if (response.redirected) {
                window.location.href = response.url;
            } else {
                return response.text().then(message => alert(message));
            }
        })
        .catch(error => {
            alert('Error updating recipe: ' + error);
        });
    });

});
