import React from "react";
import "./Pagination.css";

const Pagination = ({
    currentPage,
    totalItems,
    pageSize = 10,
    onPageChange,
    align = "end" // Start | center | End
}) => {
    const totalPages = Math.ceil(totalItems / pageSize);

    if (totalPages <= 1) return null;

    const pages = Array.from({length: totalPages}, (_, i) => i + 1);

    return (
        <div className={`pagination pagination-${align}`}>
            <button
                disabled={currentPage === 1}
                onClick={() => onPageChange(currentPage -1)}
            >
                Previous
            </button>

            {pages.map((page) => (
                <button
                  key={page}
                  classname={page === currentPage ? "active" : ""}
                  onClick={() => onPageChange(page)}
                >
                  {page}
                </button>
            ))}

            <button
            disabled={currentPage === totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            >
                Next
            </button>
        </div>
    );
};

export default Pagination;