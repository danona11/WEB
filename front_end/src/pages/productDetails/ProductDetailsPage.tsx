import { useEffect, useState } from "react"
import { useAppDispatch } from "../../Redux/ReduxHooks"
import { useNavigate, useParams } from "react-router-dom"
import { Box, Button, Typography } from "@mui/material"
import { fetchProductDetails } from "./callGetProductDetailsAPI"
import Product from "../../interfaces/ProductInterface"
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';

export default function ProductDetailsPage() {

    const { id } = useParams<{ id: string | undefined }>()
    const [product, setProduct] = useState<Product | null>(null)
    const nav = useNavigate()

    useEffect(() => {
        
        const fetchProduct = async () => {

            if(!id)    return

            const data = await fetchProductDetails(id)
            setProduct(data)
        }

        fetchProduct()
    }, [id])


    return (
        <>
            <Typography variant="h4" component="h1" sx={{ marginBottom: '20px' , textAlign: 'center' }}>
                {product ? product.ProductName : "Product Details"}
            </Typography>
            
            <Button aria-label="Back" variant="contained" endIcon={<ChevronLeftIcon />} onClick={() => nav(`/products`)} sx={{ marginBottom: '20px' }}>
                Back to {`\n`}
                products page
            </Button>
            
            {product ? (
                <Box>

                    <Typography variant="h5" component="h2">
                        {product.ProductName}
                    </Typography>

                    
                </Box>
            ) : (
                <Typography variant="body1">Loading product details...</Typography>
            )}

        </>
    )

}