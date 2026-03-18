import React, { useEffect, useState } from "react";

const LostItems = () => {
    const [items, setItems] = useState([]);

    useEffect(() => {
        fetch("/api/lost-items") // pastikan endpoint API benar
            .then(res => res.json())
            .then(data => setItems(data))
            .catch(err => console.error(err));
    }, []);

    return (
        <div className="container mt-4">
            <h1>Lost Items</h1>
            <div className="row">
                {items.length > 0 ? (
                    items.map(item => (
                        <div key={item.id} className="col-md-4 mb-3">
                            <div className="card">
                                {item.photo && (
                                    <img
                                        src={`/storage/${item.photo}`}
                                        className="card-img-top"
                                        alt={item.item_name}
                                    />
                                )}
                                <div className="card-body">
                                    <h5 className="card-title">{item.item_name}</h5>
                                    <p className="card-text">Category: {item.category}</p>
                                    {item.description && <p className="card-text">{item.description}</p>}
                                    <p className="card-text">Location: {item.found_location}</p>
                                    <p className="card-text">Driver: {item.driver_name}</p>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <p>No lost items found.</p>
                )}
            </div>
        </div>
    );
};

export default LostItems;