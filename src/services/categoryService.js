import api from "./api"

export async function getAllCategories(){
    const respone = await api.get('/category')
    return respone.data
}