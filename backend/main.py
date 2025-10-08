from fastapi import Depends,FastAPI
from models import Product
from database import SessionLocal,engine
from sqlalchemy.orm import Session
import database_models
from fastapi.middleware.cors import CORSMiddleware



app=FastAPI()
database_models.Base.metadata.create_all(bind=engine)

origins = [
    "http://127.0.0.1:5500",  # just the host + port
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,   # only this URL is allowed
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def greet():
    return "Welcome !"
 
products=[
    Product(id=1,name="Laptop",price=1000.0,quantity=10),
    Product(id=2,name="Mouse",price=25.0,quantity=50),
    Product(id=3,name="Keyboard",price=45.0,quantity=30)   
]

def get_db():
    db=SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    db=SessionLocal()

    count=db.query(database_models.Product).count()
    if(count==0):
        for product in products:
            db.add(database_models.Product(**product.model_dump()))
        db.commit()

init_db()

@app.get("/products")
def get_all(db:Session=Depends(get_db)):
    db_products=db.query(database_models.Product).all()
    return db_products

@app.get("/product/{id}")
def get_by_id(id:int,db:Session=Depends(get_db)):
    db_product=db.query(database_models.Product).filter(database_models.Product.id==id).first()
    if db_product:
        return db_product
    return "product not found"
        
@app.post("/product")
def add_product(product:Product,db:Session=Depends(get_db)):
    db.add(database_models.Product(**product.model_dump()))
    db.commit()
    return product


@app.delete("/product")
def delete_product(id:int,db:Session=Depends(get_db)):
    db_product=db.query(database_models.Product).filter(database_models.Product.id==id).first()
    if db_product:
        db.delete(db_product)
        db.commit()
        return "product deleted"
    else:
        return "product not found"



@app.put("/product")
def update_product(id:int,product:Product,db:Session=Depends(get_db)):
    db_product=db.query(database_models.Product).filter(database_models.Product.id==id).first()
    if db_product:
        db_product.name=product.name
        db_product.price=product.price
        db_product.quantity=product.quantity
        db.commit()
        return "product updated"
    else:
        return "product not found"
            
    

