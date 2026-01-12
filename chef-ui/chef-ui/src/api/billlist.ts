// src/api/orders.ts

import { mockbills } from "../mocks/billmock";
export const getBills = async () => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(mockbills);
        }, 500); // Simulate network delay
    });
};



