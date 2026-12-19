-- GoogleSQL / BigQuery. Xem chi phí ước tính trước khi chạy.
-- Xuất bảng kết quả dưới dạng newline-delimited JSON, UTF-8.
-- Mỗi dòng là một công bố cấp bằng, không gộp họ. Kiểm tra mã loại
-- theo nước trước khi phân tích. Không có trạng thái hiệu lực ở đây.
WITH grants AS (
  SELECT REPLACE(publication_number,'-','') AS id, family_id AS family,
    COALESCE((SELECT t.text FROM UNNEST(title_localized) t WHERE t.language='en' LIMIT 1),
             title_localized[SAFE_OFFSET(0)].text) AS title,
    assignee[SAFE_OFFSET(0)] AS owner, inventor[SAFE_OFFSET(0)] AS inventor,
    SAFE.PARSE_DATE('%Y%m%d',CAST(filing_date AS STRING)) AS filed,
    SAFE.PARSE_DATE('%Y%m%d',CAST(priority_date AS STRING)) AS priority,
    SAFE.PARSE_DATE('%Y%m%d',CAST(publication_date AS STRING)) AS published,
    ARRAY_TO_STRING(ARRAY(SELECT c.code FROM UNNEST(cpc) c), ' ') AS cpc
  FROM `patents-public-data.patents.publications`
  WHERE grant_date > 0 AND publication_date = grant_date AND kind_code LIKE 'B%'
    AND EXISTS (SELECT 1 FROM UNNEST(cpc) c WHERE REGEXP_CONTAINS(c.code,
    r'^(G02B21/|G01Q|H01J37/(26|28)|G01N21/9|H05K13/08|G01R31/28|G01N15/14|A01C1/|C08B15/|A23L2/|A61B)'))
), labeled AS (
  SELECT *, EXTRACT(YEAR FROM filed)+20 AS horizon,
  CASE WHEN REGEXP_CONTAINS(LOWER(title),r'surgic|clinical|medical|endoscop|ophthalm|diagnos') THEN 'm'
  ELSE CONCAT(
    IF(REGEXP_CONTAINS(cpc,r'G02B21/'),'o',''),
    IF(REGEXP_CONTAINS(cpc,r'H01J37/(26|28)'),'e',''),
    IF(CONTAINS_SUBSTR(cpc,'G01Q'),'p',''),
    IF(REGEXP_CONTAINS(LOWER(title),r'deep learning|machine learning|neural network|artificial intelligence'),'a',''),
    IF(REGEXP_CONTAINS(LOWER(title),r'coconut water|bacterial cellulose|nata de coco|microbial cellulose'),'c',''),
    IF(REGEXP_CONTAINS(LOWER(title),r'food packaging|beverage|coconut water|food inspection'),'f',''),
    IF(REGEXP_CONTAINS(LOWER(title),r'plankton|microplastic|water quality|algae'),'w',''),
    IF(REGEXP_CONTAINS(LOWER(title),r'microbial|bacteria|cytometry'),'b',''),
    IF(REGEXP_CONTAINS(LOWER(title),r'pollen|seed sorting|seed classification|germination'),'g',''),
    IF(REGEXP_CONTAINS(LOWER(title),r'wafer|semiconductor inspection|reticle inspection'),'v',''),
    IF(REGEXP_CONTAINS(LOWER(title),r'printed circuit board|solder inspection'),'h',''),
    IF(REGEXP_CONTAINS(LOWER(title),r'educational microscope|portable microscope'),'s',''),
    IF(REGEXP_CONTAINS(LOWER(title),r'digital microscope|computational microscopy|ptychograph'),'d',''))
  END AS tags FROM grants
)
SELECT * FROM labeled WHERE tags != '' AND title IS NOT NULL
 AND (tags!='m' OR REGEXP_CONTAINS(LOWER(title),r'microscop|imaging'))
ORDER BY IF(horizon BETWEEN 2026 AND 2036,0,1), horizon, id
