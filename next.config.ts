import os from "os";
import type { NextConfig } from "next";

const lanHosts = Object.values(os.networkInterfaces())
  .flat()
  .filter((iface): iface is os.NetworkInterfaceInfo => Boolean(iface && iface.family === "IPv4" && !iface.internal))
  .map((iface) => iface.address);

const nextConfig: NextConfig = {
  allowedDevOrigins: Array.from(new Set([...lanHosts, "192.168.100.179", "*.local"])),
};

export default nextConfig;
