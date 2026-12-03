# Nguồn ảnh mẫu

Các ảnh được lưu cục bộ để site không phụ thuộc vào máy chủ ảnh bên ngoài:

- `hero-excavator.jpg`: https://www.hyundai-ce.eu/en/products/excavators/crawler-excavators/hx360l
- `crawler-excavator.png`: https://na.hd-hyundaice.com/equipment/crawler-excavators/hx400l
- `wheeled-excavator.jpg`: https://www.hyundai-ce.eu/en/products/excavators/wheeled-excavators/hw140a
- `mini-excavator.jpg`: https://www.hyundai-ce.eu/en/products/excavators/compact-excavators

Vui lòng xác nhận quyền sử dụng thương mại và thay ảnh bằng tư liệu được cấp phép nếu cần.


## Crawled product images

Five wheeled excavator models and product gallery images were imported from these product pages on https://mayxuchyundai.vn/collections/may-xuc-banh-lop and its page 2:

- https://mayxuchyundai.vn/products/hyundai-robex-r60w-9s-1
- https://mayxuchyundai.vn/products/may-xuc-dao-r140w-9s-gau-0-58m3
- https://mayxuchyundai.vn/products/hyundai-robex-r180w-9s
- https://mayxuchyundai.vn/products/may-xuc-dao-banh-lop-hyundai-r210w-9s-gau-0-92m3
- https://mayxuchyundai.vn/products/may-xuc-lop-hyundai

Product gallery files are stored in one subfolder per model under `images/`, named `image_1`, `image_2`, and so on. The gallery paths in `data/products.json` point to these folders. When multiple product records use the same model name but have different galleries, the folder name also includes the product ID to keep the sets separate. Confirm image rights and current specifications before publishing commercially.
