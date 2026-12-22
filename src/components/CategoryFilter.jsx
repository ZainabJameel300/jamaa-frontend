import { useState, useEffect } from "react";
import { getAllCategories } from "../services/categoryService";
import Skeleton from "./Skeleton";
import "../style/CategoryFilter.css";

function CategoryFilter({ selectedCategory, setSelectedCategory }) {

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        getAllCategories()
            .then((response) => {
                if (active) setCategories(Array.isArray(response) ? response : []);
            })
            .catch((error) => {
                if (active) console.log(error);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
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

            {loading && (
                <>
                    <span className="skeleton-loading-label" role="status">Loading event categories.</span>
                    {[68, 84, 74].map((width) => (
                        <Skeleton key={width} className="skeleton--pill" width={width} height={41} />
                    ))}
                </>
            )}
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
