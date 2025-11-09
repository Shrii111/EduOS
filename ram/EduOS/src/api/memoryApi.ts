import axios from "axios";
import { API_BASE_URL } from "../config";

export const fetchMemoryTable = async () => {
  try {
    const res = await axios.get(`${API_BASE_URL}/memory/table`);
    return res.data;
  } catch (err) {
    console.error("Failed to fetch memory table:", err);
    return [];
  }
};
