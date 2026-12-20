import { useState, useEffect } from "react";
import { getAllCategories } from "../services/categoryService";
import "../style/CategoryFilter.css";

function CategoryFilter({ selectedCategory, setSelectedCategory }) {

    const [categories, setCategories] = useState([]);

    async function loadCategories() {
        try {
            const response = await getAllCategories();
            setCategories(response);
        } catch (err) {
            console.log(err);
        }
    }

    useEffect(() => {
        loadCategories();
    }, []);

    return (
        <div className="category-filters">

            <button
                className={`category-filter ${
                    selectedCategory === "" ? "active" : ""
                }`}
                onClick={() => setSelectedCategory("")}
            >
                All
            </button>

            {categories.map((category) => (
                <button
                    key={category._id}
                    className={`category-filter ${
                        selectedCategory === category._id ? "active" : ""
                    }`}
                    onClick={() => setSelectedCategory(category._id)}
                >
                    {category.category}
                </button>
            ))}

        </div>
    );
}

export default CategoryFilter;