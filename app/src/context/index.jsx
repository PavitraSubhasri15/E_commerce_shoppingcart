// //create the context
// //provide the state to context
// //wrap context in root component
// //consume the context using useContext

// import { createContext, useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";

// export const ShoppingCartContext = createContext(null);

// function ShoppingCartProvider({ children }) {
//   const [loading, setLoading] = useState(true);
//   const [listOfProducts, setListOfProducts] = useState([]);
//   const [productDetails, setProductDetails] = useState(null);
//   const [cartItems, setCartItems] = useState([]);
//   const navigate = useNavigate();

//   async function fetchListOfProducts() {
//     const apiResponse = await fetch("https://dummyjson.com/products");
//     const result = await apiResponse.json();

//     if (result && result?.products) {
//       setListOfProducts(result?.products);
//       setLoading(false);
//     }
//   }

//   function handleAddToCart(getProductDetails) {
//     console.log(getProductDetails);

//     let cpyExistingCartItems = [...cartItems];
//     const findIndexOfCurrentItem = cpyExistingCartItems.findIndex(
//       (cartItem) => cartItem.id === getProductDetails.id
//     );

//     console.log(findIndexOfCurrentItem);

//     if (findIndexOfCurrentItem === -1) {
//       cpyExistingCartItems.push({
//         ...getProductDetails,
//         quantity: 1,
//         totalPrice: getProductDetails?.price,
//       });
//     } else {
//       console.log("its coming here");
//       cpyExistingCartItems[findIndexOfCurrentItem] = {
//         ...cpyExistingCartItems[findIndexOfCurrentItem],
//         quantity: cpyExistingCartItems[findIndexOfCurrentItem].quantity + 1,
//         totalPrice:
//           (cpyExistingCartItems[findIndexOfCurrentItem].quantity + 1) *
//           cpyExistingCartItems[findIndexOfCurrentItem].price,
//       };
//     }

//     console.log(cpyExistingCartItems, "cpyExistingCartItems");
//     setCartItems(cpyExistingCartItems);
//     localStorage.setItem("cartItems", JSON.stringify(cpyExistingCartItems));
//     navigate("/cart");
//   }

//   function handleRemoveFromCart(getProductDetails, isFullyRemoveFromCart) {
//     let cpyExistingCartItems = [...cartItems];
//     const findIndexOfCurrentCartItem = cpyExistingCartItems.findIndex(
//       (item) => item.id === getProductDetails.id
//     );

//     if (isFullyRemoveFromCart) {
//       cpyExistingCartItems.splice(findIndexOfCurrentCartItem, 1);
//     } else {
//       cpyExistingCartItems[findIndexOfCurrentCartItem] = {
//         ...cpyExistingCartItems[findIndexOfCurrentCartItem],
//         quantity: cpyExistingCartItems[findIndexOfCurrentCartItem].quantity - 1,
//         totalPrice:
//           (cpyExistingCartItems[findIndexOfCurrentCartItem].quantity - 1) *
//           cpyExistingCartItems[findIndexOfCurrentCartItem].price,
//       };
//     }

//     localStorage.setItem("cartItems", JSON.stringify(cpyExistingCartItems));
//     setCartItems(cpyExistingCartItems);
//   }

//   useEffect(() => {
//     fetchListOfProducts();
//     setCartItems(JSON.parse(localStorage.getItem("cartItems") || []));
//   }, []);

//   console.log(cartItems);

//   return (
//     <ShoppingCartContext.Provider
//       value={{
//         listOfProducts,
//         loading,
//         setLoading,
//         productDetails,
//         setProductDetails,
//         handleAddToCart,
//         cartItems,
//         handleRemoveFromCart,
//       }}
//     >
//       {children}
//     </ShoppingCartContext.Provider>
//   );
// }

// export default ShoppingCartProvider;
import { createContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export const ShoppingCartContext = createContext(null);

function ShoppingCartProvider({ children }) {
  const [loading, setLoading] = useState(true);
  const [listOfProducts, setListOfProducts] = useState([]);
  const [productDetails, setProductDetails] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const navigate = useNavigate();

  async function fetchListOfProducts() {
    try {
      const apiResponse = await fetch("https://dummyjson.com/products");
      const result = await apiResponse.json();

      if (result && result?.products) {
        setListOfProducts(result?.products);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  }

  function handleAddToCart(getProductDetails) {
    let cpyExistingCartItems = [...cartItems];
    const findIndexOfCurrentItem = cpyExistingCartItems.findIndex(
      (cartItem) => cartItem.id === getProductDetails.id
    );

    if (findIndexOfCurrentItem === -1) {
      cpyExistingCartItems.push({
        ...getProductDetails,
        quantity: 1,
        totalPrice: getProductDetails?.price,
      });
    } else {
      cpyExistingCartItems[findIndexOfCurrentItem] = {
        ...cpyExistingCartItems[findIndexOfCurrentItem],
        quantity: cpyExistingCartItems[findIndexOfCurrentItem].quantity + 1,
        totalPrice:
          (cpyExistingCartItems[findIndexOfCurrentItem].quantity + 1) *
          cpyExistingCartItems[findIndexOfCurrentItem].price,
      };
    }

    setCartItems(cpyExistingCartItems);
    localStorage.setItem("cartItems", JSON.stringify(cpyExistingCartItems));
    navigate("/cart");
  }

  function handleRemoveFromCart(getProductDetails, isFullyRemoveFromCart) {
    let cpyExistingCartItems = [...cartItems];
    const findIndexOfCurrentCartItem = cpyExistingCartItems.findIndex(
      (item) => item.id === getProductDetails.id
    );

    if (findIndexOfCurrentCartItem === -1) return;

    if (isFullyRemoveFromCart) {
      cpyExistingCartItems.splice(findIndexOfCurrentCartItem, 1);
    } else {
      const updatedQuantity = cpyExistingCartItems[findIndexOfCurrentCartItem].quantity - 1;
      
      if (updatedQuantity <= 0) {
        cpyExistingCartItems.splice(findIndexOfCurrentCartItem, 1);
      } else {
        cpyExistingCartItems[findIndexOfCurrentCartItem] = {
          ...cpyExistingCartItems[findIndexOfCurrentCartItem],
          quantity: updatedQuantity,
          totalPrice: updatedQuantity * cpyExistingCartItems[findIndexOfCurrentCartItem].price,
        };
      }
    }

    setCartItems(cpyExistingCartItems);
    localStorage.setItem("cartItems", JSON.stringify(cpyExistingCartItems));
  }

  function clearCart() {
    setCartItems([]);
    localStorage.removeItem("cartItems");
  }

  function getCartTotal() {
    return cartItems.reduce((total, item) => total + (item.totalPrice || 0), 0);
  }

  function getCartItemsCount() {
    return cartItems.reduce((count, item) => count + (item.quantity || 0), 0);
  }

  useEffect(() => {
    fetchListOfProducts();
    
    // Safely get and parse cartItems from localStorage
    const storedCartItems = localStorage.getItem("cartItems");
    if (storedCartItems) {
      try {
        const parsedItems = JSON.parse(storedCartItems);
        if (Array.isArray(parsedItems)) {
          setCartItems(parsedItems);
        }
      } catch (error) {
        console.error("Error parsing cart items from localStorage:", error);
        localStorage.removeItem("cartItems");
        setCartItems([]);
      }
    } else {
      setCartItems([]);
    }
  }, []);

  const contextValue = {
    listOfProducts,
    loading,
    setLoading,
    productDetails,
    setProductDetails,
    handleAddToCart,
    cartItems,
    handleRemoveFromCart,
    clearCart,
    getCartTotal,
    getCartItemsCount,
  };

  return (
    <ShoppingCartContext.Provider value={contextValue}>
      {children}
    </ShoppingCartContext.Provider>
  );
}

export default ShoppingCartProvider;