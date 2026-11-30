export const extraObjectives=[
  {
    "id": "C-M01",
    "module": "C",
    "topic": "Đánh giá",
    "level": 3,
    "seconds": 90,
    "type": "Chọn nhiều",
    "version": "4.0",
    "editorialRevision": 4,
    "prompt": "Một hệ thống xét hồ sơ đôi khi từ chối người thực sự đủ điều kiện. Muốn so sánh mức bỏ sót giữa các nhóm người và biết tỷ lệ có dựa trên đủ trường hợp hay không, cần hai thông tin nào? Chọn đúng hai phương án.",
    "options": [
      "Tỷ lệ người đủ điều kiện bị từ chối ở từng nhóm",
      "Số người thực sự đủ điều kiện trong từng nhóm",
      "Tỷ lệ dự đoán đúng chung trên toàn bộ dữ liệu",
      "Tổng số hồ sơ được chấp nhận ở tất cả nhóm"
    ],
    "key": "0,1",
    "reasons": [
      "Tỷ lệ này cho biết trong những người đủ điều kiện của mỗi nhóm, có bao nhiêu phần bị bỏ sót. Đây là phép đo trực tiếp loại lỗi cần so.",
      "Số người đủ điều kiện là mẫu số của tỷ lệ bỏ sót. Một tỷ lệ từ 2 người dễ thay đổi hơn tỷ lệ từ hàng nghìn người; cần mẫu số để đọc kết quả đúng mức.",
      "Điểm chung trộn các nhóm và các loại lỗi, nên có thể cao dù một nhóm bị bỏ sót nhiều.",
      "Tổng được chấp nhận không cho biết nhóm nào có người đủ điều kiện bị từ chối nhầm."
    ],
    "teaching": {
      "prerequisite": "Muốn so một tỷ lệ, cần biết đang đếm điều gì và chia cho nhóm nào. Một người đủ điều kiện nhưng bị từ chối là một trường hợp bị bỏ sót.",
      "concept": "Đo đúng loại sai sót ở từng nhóm, đồng thời xem số mẫu phía sau mỗi tỷ lệ trước khi kết luận.",
      "terms": [
        {
          "term": "Âm giả (false negative)",
          "definition": "Trường hợp thực tế thuộc nhóm cần nhận diện nhưng mô hình nói không thuộc nhóm đó; trong đề là người đủ điều kiện bị từ chối."
        },
        {
          "term": "Tỷ lệ âm giả",
          "definition": "Số người đủ điều kiện bị bỏ sót chia cho tổng số người thực sự đủ điều kiện của nhóm."
        },
        {
          "term": "Mẫu số",
          "definition": "Số nằm dưới phép chia; ở đây là tổng số người thực sự đủ điều kiện."
        },
        {
          "term": "Cỡ mẫu",
          "definition": "Số trường hợp đứng sau một phép đo; mẫu quá nhỏ làm tỷ lệ có thể dao động mạnh."
        }
      ],
      "steps": [
        "Với mỗi nhóm, xác định những hồ sơ thực sự đủ điều kiện bằng thông tin đã được kiểm chứng.",
        "Đếm người trong số đó bị từ chối và chia cho số người đủ điều kiện của chính nhóm để có tỷ lệ bỏ sót.",
        "Báo đồng thời tỷ lệ bỏ sót và số người đủ điều kiện. Chọn hai thông tin này; tổng điểm và tổng được duyệt chưa trả lời vấn đề."
      ],
      "workedExample": "Nhóm A có 1 trong 2 người đủ điều kiện bị bỏ sót: 50%. Nhóm B có 50 trong 100 người bị bỏ sót: cũng 50%. Hai tỷ lệ bằng nhau nhưng khác nhiều về số mẫu; cần đọc cả tỷ lệ lẫn mẫu số.",
      "commonMistake": "Chọn một tỷ lệ mà bỏ qua nó được tính trên bao nhiêu người, hoặc dùng tỷ lệ đúng chung để nói về một loại lỗi cụ thể."
    }
  },
  {
    "id": "B-T01",
    "module": "B",
    "topic": "Dữ liệu",
    "level": 2,
    "seconds": 60,
    "type": "Một lựa chọn",
    "version": "4.0",
    "editorialRevision": 4,
    "prompt": "Khi ghép bảng bằng LEFT JOIN, mỗi mã trong bảng bên trái chỉ xuất hiện một lần. Số dòng kết quả vẫn có thể nhiều hơn số dòng bảng trái không? Chọn nhận định kèm lý do đúng.",
    "options": [
      "Có, nếu một dòng bên trái khớp nhiều dòng bên phải.",
      "Không, vì khóa duy nhất bên trái buộc bên phải cũng duy nhất.",
      "Không, vì LEFT JOIN luôn giữ đúng số dòng của bảng trái.",
      "Có, nhưng chỉ khi bảng bên trái đã có mã trùng."
    ],
    "key": 0,
    "reasons": [
      "Mỗi kết quả khớp tạo một dòng. Một khách trong bảng trái có hai đơn ở bảng phải sẽ tạo hai dòng sau ghép, dù mã khách ở bảng trái là duy nhất.",
      "Tính duy nhất của một bảng không tự đặt ràng buộc lên bảng khác. Bảng phải vẫn có thể có nhiều dòng cùng mã dùng để ghép.",
      "LEFT JOIN bảo đảm giữ dòng trái không có kết quả khớp; nó không bảo đảm mỗi dòng trái chỉ xuất hiện một lần khi có nhiều kết quả khớp.",
      "Mã trùng bên trái không phải điều kiện bắt buộc. Chỉ cần một dòng trái khớp hai dòng phải đã có thể tăng số dòng."
    ],
    "teaching": {
      "prerequisite": "Bảng dữ liệu gồm các dòng và cột. Khi ghép hai bảng, chương trình tìm các dòng có giá trị khóa phù hợp để nối thông tin.",
      "concept": "Số dòng sau ghép phụ thuộc số kết quả khớp giữa hai bảng, không chỉ phụ thuộc việc bảng trái có mã duy nhất.",
      "terms": [
        {
          "term": "Khóa ghép",
          "definition": "Cột hoặc nhóm cột được dùng để xác định những dòng liên quan giữa hai bảng, ví dụ mã khách."
        },
        {
          "term": "LEFT JOIN",
          "definition": "Cách ghép giữ mọi dòng bên trái. Có nhiều dòng phải khớp thì tạo nhiều dòng kết quả; không khớp thì các cột phía phải nhận giá trị thiếu."
        },
        {
          "term": "Khóa duy nhất",
          "definition": "Giá trị khóa không lặp trong bảng đang xét; tính chất này không tự áp dụng sang bảng khác."
        },
        {
          "term": "Quan hệ một–nhiều",
          "definition": "Một đối tượng ở bảng này liên quan nhiều dòng ở bảng kia, như một khách có nhiều đơn."
        }
      ],
      "steps": [
        "Giả sử bảng trái có đúng một dòng khách K1, nên khóa bên trái là duy nhất.",
        "Nếu bảng phải có hai đơn D1 và D2 của K1, dòng khách K1 khớp cả hai dòng đơn.",
        "Kết quả có (K1,D1) và (K1,D2): hai dòng từ một dòng trái. Vì thế số dòng vẫn có thể tăng."
      ],
      "workedExample": "Bảng khách có A và B, mỗi mã một lần. Bảng đơn có hai đơn của A và không có đơn của B. LEFT JOIN tạo hai dòng cho A và một dòng B với thông tin đơn bị thiếu: tổng 3 dòng thay vì 2.",
      "commonMistake": "Hiểu “giữ mọi dòng bên trái” thành “giữ nguyên đúng số dòng bên trái”. Cần kiểm tra số kết quả khớp ở bảng phải."
    }
  }
];
export function toggleChoice(value,index){
 const picked=new Set(value===-1?[]:String(value).split(',').map(Number));
 if(picked.has(index))picked.delete(index);else picked.add(index);
 return [...picked].sort((a,b)=>a-b).join(',')||-1;
}
