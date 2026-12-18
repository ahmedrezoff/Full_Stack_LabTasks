import axios from "axios";

export function savedCustomer()
{
    try
    {
        const customer = JSON.parse(sessionStorage.getItem("storeCustomer"));
        return typeof customer?.token === "string" ? customer : null;
    }
    catch
    {
        return null;
    }
}

export const api = axios.create({ baseURL: "/api", timeout: 10000 });

api.interceptors.request.use(config =>
{
    const customer = savedCustomer();
    if (customer)
    {
        config.headers.Authorization = "Bearer " + customer.token;
    }
    return config;
});

export function errorMessage(error)
{
    return error.response?.data?.message || "Could not reach the store. Please try again.";
}
