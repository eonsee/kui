```java
/**
 * Generate the task number
 */
@Override
public String genTaskNo(){
    // 1. Get the current time
    String currentDate = DateTimeFormatter.ofPattern("yyyyMMdd").format(LocalDate.now());
    // 2. Query the database for the largest document number for this prefix and the current date
    String prefix = "TNo.";
    String maxTaskNo = cmsTaskMapper.findCmsTaskMaxTaskNo(prefix, currentDate);
    // 3. Initialize the document number
    String newTaskNo = prefix + currentDate + "001";
    // 4. Check whether it already exists
    if (StringUtils.isNotEmpty(maxTaskNo)){
        int serialStartIndex = prefix.length() + 8;
        String numberPart = maxTaskNo.substring(serialStartIndex);
        int number = Integer.parseInt(numberPart);
        number++;
        newTaskNo = prefix + currentDate + String.format("%03d", number);
    }
    return newTaskNo;
}
```

```html
<el-table-column label="生效状态" align="center" prop="beffect" width="100">
  <template slot-scope="scope">
    <span slot="reference" v-if="scope.row.beffect == 1">
      <i class="dotClass" style="background-color: springgreen;width:10px;height:10px;border-radius:50%;display:block"></i>
    </span>
    <span slot="reference" v-if="scope.row.beffect == 0">
      <i class="dotClass" style="background-color: red;width:10px;height:10px;border-radius:50%;display:block"></i>
    </span>
  </template>
</el-table-column>
```

## RuoYi Styles

```css
// to fix style
.el-form-search {
  float: right;
  .el-form-search-item {
    margin-bottom: 0px;
    .el-input__inner {
      width: 140px;
    }
  }
}

.el-define-box {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  margin-left: auto;
}

.row-flex-middle {
  display: flex;
  align-items: center;
}
```
