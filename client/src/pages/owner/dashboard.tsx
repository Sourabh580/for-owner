import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Bell,
  Users,
  Clock,
  Check,
  CheckCheck,
  DollarSign,
  X,
  LogOut,
  Store,
} from "lucide-react";

interface Order {
  id: string;
  customer?: string;
  table?: string;
  dish?: string;
  dishId?: string;
  price?: number;
  time?: string;
  status?: "pending" | "accepted" | "rejected" | "completed";
}

export default function OwnerDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const lastOrderCount = useRef(0);
  const dingRef = useRef<HTMLAudioElement | null>(null);

  // 🔔 Load local orders
  const fetchOrders = () => {
    setIsLoading(true);
    try {
      const data = JSON.parse(localStorage.getItem("orders") || "[]");
      setOrders(data);
      // Detect new order
      if (data.length > lastOrderCount.current) {
        dingRef.current?.play();
      }
      lastOrderCount.current = data.length;
    } catch {
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    dingRef.current = new Audio(
      "https://actions.google.com/sounds/v1/alarms/beep_short.ogg"
    ); // ✅ lightweight ding
    fetchOrders();
    const interval = setInterval(fetchOrders, 2000); // refresh every 2 sec
    return () => clearInterval(interval);
  }, []);

  // 🟢 Update status locally
  const updateOrderStatus = (orderId: string, status: string) => {
    const updated = orders.map((o) =>
      o.id === orderId ? { ...o, status } : o
    );
    localStorage.setItem("orders", JSON.stringify(updated));
    setOrders(updated);
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-l-yellow-400";
      case "accepted":
        return "bg-green-100 text-green-800 border-l-green-400";
      case "rejected":
        return "bg-red-100 text-red-800 border-l-red-400";
      case "completed":
        return "bg-blue-100 text-blue-800 border-l-blue-400";
      default:
        return "bg-gray-100 text-gray-800 border-l-gray-400";
    }
  };

  const getTimeAgo = (dateString?: string) => {
    if (!dateString) return "";
    const diff = Date.now() - new Date(dateString).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const acceptedOrders = orders.filter((o) => o.status === "accepted").length;
  const completedOrders = orders.filter((o) => o.status === "completed").length;
  const totalRevenue = orders
    .filter((o) => o.status === "completed")
    .reduce((sum, o) => sum + (o.price || 0), 0);

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card/80 border-b border-border px-6 py-4 navbar-blur sticky top-0 z-40">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <img
              src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60"
              alt="Restaurant logo"
              className="w-12 h-12 rounded-lg object-cover"
            />
            <div>
              <h1 className="text-xl font-bold text-foreground font-serif">
                Bella Vista
              </h1>
              <p className="text-muted-foreground text-sm">
                Order Management Dashboard
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 bg-accent px-3 py-2 rounded-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-accent-foreground text-sm font-medium">
                Live Orders
              </span>
            </div>
            <button className="relative p-2 text-muted-foreground hover:text-foreground transition-colors">
              <Bell className="w-5 h-5" />
              {pendingOrders > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {pendingOrders}
                </span>
              )}
            </button>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <Users className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="text-foreground font-medium">Owner</span>
            </div>
            <Button variant="outline" size="sm">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="p-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Pending</p>
                  <p className="text-2xl font-bold text-foreground">
                    {pendingOrders}
                  </p>
                </div>
                <Clock className="w-5 h-5 text-yellow-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Accepted</p>
                  <p className="text-2xl font-bold text-foreground">
                    {acceptedOrders}
                  </p>
                </div>
                <Check className="w-5 h-5 text-green-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Completed</p>
                  <p className="text-2xl font-bold text-foreground">
                    {completedOrders}
                  </p>
                </div>
                <CheckCheck className="w-5 h-5 text-blue-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">Revenue</p>
                  <p className="text-2xl font-bold text-foreground">
                    ₹{totalRevenue.toFixed(2)}
                  </p>
                </div>
                <DollarSign className="w-5 h-5 text-green-700" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Orders */}
        {isLoading ? (
          <div className="flex items-center justify-center py-8 text-muted-foreground">
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Store className="w-16 h-16 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-lg">No orders yet</p>
            <p className="text-muted-foreground text-sm">
              Orders will appear here when customers place them
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {orders.map((order) => (
              <Card
                key={order.id}
                className={`border-l-4 ${getStatusColor(order.status)}`}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline">
                        {order.status?.charAt(0).toUpperCase() +
                          order.status?.slice(1)}
                      </Badge>
                      <span className="text-muted-foreground text-sm">
                        {getTimeAgo(order.time)}
                      </span>
                    </div>
                    <Badge className="bg-primary/10 text-primary">
                      Table {order.table || "-"}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center mb-6">
                    <p className="font-medium text-foreground">{order.dish}</p>
                    <p className="font-medium text-foreground">
                      ₹{order.price}
                    </p>
                  </div>
                  <div className="border-t border-border pt-4">
                    {order.status === "pending" && (
                      <div className="flex space-x-3">
                        <Button
                          variant="destructive"
                          className="flex-1"
                          onClick={() =>
                            updateOrderStatus(order.id, "rejected")
                          }
                        >
                          <X className="w-4 h-4 mr-2" />
                          Reject
                        </Button>
                        <Button
                          className="flex-1 bg-green-600 text-white hover:bg-green-700"
                          onClick={() =>
                            updateOrderStatus(order.id, "accepted")
                          }
                        >
                          <Check className="w-4 h-4 mr-2" />
                          Accept
                        </Button>
                      </div>
                    )}
                    {order.status === "accepted" && (
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-muted-foreground">
                          Est. Ready in 15 min
                        </div>
                        <Button
                          className="bg-primary text-primary-foreground hover:bg-primary/90"
                          onClick={() =>
                            updateOrderStatus(order.id, "completed")
                          }
                        >
                          <CheckCheck className="w-4 h-4 mr-2" />
                          Mark Ready
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
