// src/navigation/RootNavigator.tsx
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import LoginScreen from '../screens/LoginScreen';
import AccessChoiceScreen from '../screens/AccessChoiceScreen';
import JoinRestaurantScreen from '../screens/JoinRestaurantScreen';
import RestaurantSwitcherScreen from '../screens/RestaurantSwitcherScreen';
import RestaurantSetupScreen from '../screens/RestaurantSetupScreen';

import MenuScreen from '../screens/MenuScreen';
import CartScreen from '../screens/CartScreen';
import TablesScreen from '../screens/TablesScreen';
import OrdersScreen from '../screens/OrdersScreen';
import OrderDetailsScreen from '../screens/OrderDetailsScreen';
import KitchenScreen from '../screens/KitchenScreen';
import ReportsScreen from '../screens/ReportsScreen';

import MoreScreen from '../screens/MoreScreen';
import StaffScreen from '../screens/StaffScreen';
import InviteStaffScreen from '../screens/InviteStaffScreen';
import PrinterScreen from '../screens/PrinterScreen';
import MenuManagementScreen from '../screens/MenuManagementScreen';
import PaymentGatewayScreen from '../screens/PaymentGatewayScreen';
import OfflineSyncScreen from '../screens/OfflineSyncScreen';
import ReceiptTemplateScreen from '../screens/ReceiptTemplateScreen';
import OrderSuccessScreen from '../screens/OrderSuccessScreen';

import { Colors } from '../lib/theme';
import { useStore } from '../store';
import { getTenantContext } from '../services/tenantService';

import CustomersScreen from '../screens/CustomersScreen';
import CustomerDetailsScreen from '../screens/CustomerDetailsScreen';


import InventoryScreen from '../screens/InventoryScreen';
import AddInventoryItemScreen from '../screens/AddInventoryItemScreen';
import LowStockScreen from '../screens/LowStockScreen';


//import CustomersBase from '../screens/CustomersBase';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function AccessStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: Colors.bg },
      }}
    >
      <Stack.Screen name="AccessChoice" component={AccessChoiceScreen} />
      <Stack.Screen name="JoinRestaurant" component={JoinRestaurantScreen} />
      <Stack.Screen
        name="RestaurantSwitcher"
        component={RestaurantSwitcherScreen}
      />
      <Stack.Screen name="RestaurantSetup" component={RestaurantSetupScreen} />
    </Stack.Navigator>
  );
}

function MenuStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: Colors.bg },
      }}
    >
      <Stack.Screen name="MenuBase" component={MenuScreen} />
      <Stack.Screen name="Cart" component={CartScreen} />
    </Stack.Navigator>
  );
}

function OrdersStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: Colors.bg },
      }}
    >
      <Stack.Screen name="OrdersBase" component={OrdersScreen} />
      <Stack.Screen name="OrderDetailsScreen" component={OrderDetailsScreen} />
    </Stack.Navigator>
  );
}

function CustomersStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: Colors.bg },
      }}
    >
      <Stack.Screen
        name="CustomersBase"
        component={CustomersScreen}
      />

      <Stack.Screen
        name="CustomerDetails"
        component={CustomerDetailsScreen}
      />
    </Stack.Navigator>
  );
}
function MoreStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: Colors.bg },
      }}
    >
      <Stack.Screen name="MoreBase" component={MoreScreen} />
      <Stack.Screen name="StaffScreen" component={StaffScreen} />
      <Stack.Screen name="InviteStaffScreen" component={InviteStaffScreen} />
      <Stack.Screen
        name="RestaurantSwitcherScreen"
        component={RestaurantSwitcherScreen}
      />
      <Stack.Screen name="PrinterScreen" component={PrinterScreen} />
      <Stack.Screen
        name="MenuManagementScreen"
        component={MenuManagementScreen}
      />

      <Stack.Screen
  name="InventoryScreen"
  component={InventoryScreen}
/>

<Stack.Screen
  name="AddInventoryItemScreen"
  component={AddInventoryItemScreen}
/>

<Stack.Screen
  name="LowStockScreen"
  component={LowStockScreen}
/>
      <Stack.Screen
        name="PaymentGatewayScreen"
        component={PaymentGatewayScreen}
      />
      <Stack.Screen name="OfflineSyncScreen" component={OfflineSyncScreen} />
      <Stack.Screen
        name="ReceiptTemplateScreen"
        component={ReceiptTemplateScreen}
      />
      <Stack.Screen name="JoinRestaurant" component={JoinRestaurantScreen} />
    </Stack.Navigator>
  );
}

function MainTabs() {
  const activeRole = useStore((state) => state.activeRole) || 'owner';

  const isOwnerOrManager =
    activeRole === 'owner' || activeRole === 'manager';

  const isKitchen = activeRole === 'kitchen';
  const isWaiter = activeRole === 'waiter';
  const isCashier = activeRole === 'cashier';
  const isAccountant = activeRole === 'accountant';

  const showMenu = !isKitchen && !isAccountant;
  const showTables = isOwnerOrManager || isWaiter;
  const showOrders = !isKitchen && !isAccountant;
  const showKitchen = isOwnerOrManager || isKitchen;
  const showCustomers =   isOwnerOrManager ||   isWaiter ||   isCashier;
  const showReports = isOwnerOrManager || isAccountant;
  const showMore = true;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.card,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
          height: 66,
          paddingTop: 7,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: Colors.accent,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 9,
          marginTop: 3,
          fontWeight: '800',
        },
      }}
    >
      {showMenu && (
        <Tab.Screen
          name="MenuTab"
          component={MenuStack}
          options={{
            tabBarLabel: 'Menu',
            tabBarIcon: () => <Text style={{ fontSize: 18 }}>🍽️</Text>,
          }}
        />
      )}

      {showTables && (
        <Tab.Screen
          name="TablesTab"
          component={TablesScreen}
          options={{
            tabBarLabel: 'Tables',
            tabBarIcon: () => <Text style={{ fontSize: 18 }}>🪑</Text>,
          }}
        />
      )}

      {showOrders && (
        <Tab.Screen
          name="OrdersTab"
          component={OrdersStack}
          options={{
            tabBarLabel: 'Orders',
            tabBarIcon: () => <Text style={{ fontSize: 18 }}>📋</Text>,
          }}
        />
      )}

      {showCustomers && (
  <Tab.Screen
    name="CustomersTab"
    component={CustomersStack}
    options={{
      tabBarLabel: 'Customers',
      tabBarIcon: () => (
        <Text style={{ fontSize: 18 }}>👥</Text>
      ),
    }}
  />
)}

      {showKitchen && (
        <Tab.Screen
          name="KitchenTab"
          component={KitchenScreen}
          options={{
            tabBarLabel: 'Kitchen',
            tabBarIcon: () => <Text style={{ fontSize: 18 }}>👨‍🍳</Text>,
          }}
        />
      )}

      {showReports && (
        <Tab.Screen
          name="ReportsTab"
          component={ReportsScreen}
          options={{
            tabBarLabel: 'Reports',
            tabBarIcon: () => <Text style={{ fontSize: 18 }}>📊</Text>,
          }}
        />
      )}

      {showMore && (
        <Tab.Screen
          name="MoreTab"
          component={MoreStack}
          options={{
            tabBarLabel: 'More',
            tabBarIcon: () => <Text style={{ fontSize: 18 }}>⚙️</Text>,
          }}
        />
      )}
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const user = useStore((state) => state.user);
  const activeRestaurantId = useStore((state) => state.activeRestaurantId);
  const setTenantContext = useStore((state) => state.setTenantContext);
  const fetchOrders = useStore((state) => state.fetchOrders);

  const [loadingTenant, setLoadingTenant] = useState(false);

  useEffect(() => {
    const loadTenant = async () => {
      if (!user?.id) {
        setTenantContext({
          restaurantId: null,
          branchId: null,
          role: null,
        });
        return;
      }

      if (activeRestaurantId) {
        return;
      }

      setLoadingTenant(true);

      try {
        const context = await getTenantContext(user.id);

        if (context?.restaurantId) {
          setTenantContext({
            restaurantId: context.restaurantId,
            branchId: context.branchId,
            role: context.role,
          });
        }
      } catch (error) {
        console.log('Tenant load error:', error);
      } finally {
        setLoadingTenant(false);
      }
    };

    loadTenant();
  }, [user?.id, activeRestaurantId, setTenantContext]);

  useEffect(() => {
    if (activeRestaurantId) {
      fetchOrders();
    }
  }, [activeRestaurantId, fetchOrders]);

  if (loadingTenant) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: Colors.bg,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator color={Colors.accent} size="large" />
        <Text
          style={{
            color: Colors.textMuted,
            marginTop: 12,
            fontSize: 13,
          }}
        >
          Checking restaurant access...
        </Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: Colors.bg },
          animationEnabled: false,
        }}
      >
        {!user ? (
          <Stack.Screen
            name="LoginScreen"
            component={LoginScreen}
            options={{
              animationEnabled: false,
              cardStyle: { backgroundColor: Colors.bg },
            }}
          />
        ) : !activeRestaurantId ? (
          <Stack.Screen
            name="AccessStack"
            component={AccessStack}
            options={{
              animationEnabled: false,
              cardStyle: { backgroundColor: Colors.bg },
            }}
          />
        ) : (
          <>
            <Stack.Screen
              name="MainApp"
              component={MainTabs}
              options={{
                animationEnabled: false,
              }}
            />

            <Stack.Screen
              name="OrderSuccess"
              component={OrderSuccessScreen}
              options={{
                animationEnabled: true,
                cardStyle: { backgroundColor: Colors.bg },
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default RootNavigator;
