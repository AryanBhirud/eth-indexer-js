import { ethers } from "ethers";
import { WS_URL, CONTRACT_ADDRESS, CONTRACT_ABI } from "../config.js";

export const provider = new ethers.WebSocketProvider(WS_URL);
export const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
export const iface = new ethers.Interface(CONTRACT_ABI);
export const eventFragments = Object.values(iface.fragments).filter(f => f.type === "event");
