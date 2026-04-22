import axios from 'axios'

const API = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
})

export const getComponents = () => API.get('/components/')
export const createComponent = (data) => API.post('/components/', data)
export const deleteComponent = (id) => API.delete(`/components/${id}/`)

export const getVehicles = () => API.get('/vehicles/')
export const createVehicle = (data) => API.post('/vehicles/', data)
export const deleteVehicle = (id) => API.delete(`/vehicles/${id}/`)

export const getIssues = () => API.get('/issues/')
export const createIssue = (data) => API.post('/issues/', data)
export const updateIssue = (id, data) => API.patch(`/issues/${id}/`, data)
export const addComponentToIssue = (id, data) => API.post(`/issues/${id}/add_component/`, data)
export const removeComponentFromIssue = (id, data) => API.delete(`/issues/${id}/remove_component/`, { data })

export const getServiceRecords = () => API.get('/service-records/')
export const calculateService = (data) => API.post('/service-records/calculate/', data)
export const payServiceRecord = (id) => API.post(`/service-records/${id}/pay/`)

export const getRevenue = (period) => API.get(`/service-records/revenue/?period=${period}`)