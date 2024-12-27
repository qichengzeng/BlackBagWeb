<template>
	<el-dialog v-model="explainVisible" title="编辑参数说明" width="500" append-to-body='append_to_body'>
	    <el-input
	        v-model="edit_row.explain"
	        autosize
	        type="textarea"
	        placeholder="请输入参数说明"
	      />
	    <template #footer>
	      <div class="dialog-footer">
	        <el-button type="primary" @click="saveExplainValue">确定</el-button>
	      </div>
	    </template>
	</el-dialog>
	<el-dialog v-model="exampleVisible" title="编辑参数示例" width="500" append-to-body='append_to_body'>
	    <el-input
	        v-model="edit_row.example"
	        autosize
	        type="textarea"
	        placeholder="请输入参数示例"
	      />
	    <template #footer>
	      <div class="dialog-footer">
	        <el-button type="primary" @click="saveExampleValue">确定</el-button>
	      </div>
	    </template>
	</el-dialog>
	<el-table :data="tableData" row-key="id" :default-expand-all='default_expand_all'>
		<el-table-column label="参数名" prop="name" align="center" width="390px">
			<template #default="scope">
				<el-input :style="computedStyle(scope.row)" v-model="scope.row.name" placeholder="请输入参数名称"></el-input>
			</template>
		</el-table-column>
		<el-table-column width="60" align="center" label="必填" prop='is_required'>
			<template #default="scope">
				<el-checkbox :v-model="scope.row.is_required" :checked='scope.row.is_required'/>
			</template>
		</el-table-column>
		<el-table-column label="参数类型" prop="type" align="center" width="150px">
			<template #default="scope">
				<el-select v-model="scope.row.type" style="width: 100%;">
					<template  v-for="value in type_list">
						<el-option :label="value" :value="value" ></el-option>
					</template>
				</el-select>
			</template>
		</el-table-column>
		<el-table-column label="参数值" prop="value" align="center" width="300px">
			<template #default="scope">
				<el-input v-if="scope.row.type ==='Str'" style="width: 100%; box-sizing: border-box;" v-model="scope.row.value" placeholder="请输入参数值"></el-input>
				<el-input v-if="scope.row.type ==='Dynamic'" style="width: 100%; box-sizing: border-box;" v-model="scope.row.value" placeholder="请输入预期值"></el-input>
				<el-input-number v-if="scope.row.type ==='Int'" v-model="scope.row.value" :step="1"   style="width: 100%;"/>
				<el-input-number v-if="scope.row.type ==='Float'" v-model="scope.row.value" :precision="5" :step="1"   style="width: 100%;"/>
				<el-checkbox v-if="scope.row.type ==='Bool'" v-model="scope.row.value" label="勾选代表True" size="large"/>
				<el-cascader v-if="scope.row.type ==='Obj'" collapse-tags v-model='scope.row.value' :options="loc_list" :props="editProps" clearable style="width: 100%;" filterable/>
			</template>
		</el-table-column>
		<el-table-column label="参数说明" prop="explain" align="center" min-width="300px" :show-overflow-tooltip='show_overflow_tooltip'>
			<template #default="scope">
				<el-input style="width: 100%; box-sizing: border-box;" v-model="scope.row.explain" placeholder="请输入参数说明">
					 <template #append>
					    <el-button :icon="EditPen" @click="setExplainValue(scope.row)" />
					 </template>
				</el-input>
			</template>
		</el-table-column>
		<el-table-column label="参数示例" prop="example" align="center" min-width="300px" :show-overflow-tooltip='show_overflow_tooltip'>
			<template #default="scope">
				<el-input style="width: 100%; box-sizing: border-box;" v-model="scope.row.example" placeholder="请输入参数示例">
					<template #append>
					       <el-button :icon="EditPen" @click="setExampleValue(scope.row)"/>
					</template>
				</el-input>
			</template>
		</el-table-column>
		<el-table-column align="left" width="120px">
			<template #header>
				 <el-tooltip content="新增">
					 <el-button :icon="Plus" size="small" @click="pushJsonParams"></el-button>
				 </el-tooltip>
				 <el-tooltip content="导入">
				 	 <el-button :icon="UploadFilled" size="small"  @click="pushJsonParams"></el-button>
				 </el-tooltip>
			</template>
			<template #default="scope">
			  <el-tooltip content="新增">
				  <el-button v-if="scope.row.type !='Dict' && scope.row.type != 'List'" :icon="Plus" size="small" @click="addJsonParams(scope.$index, scope.row)"></el-button>
			  </el-tooltip>
			  <el-tooltip content="新增子字段">
				  <el-button v-if="scope.row.type === 'Dict' || scope.row.type === 'List'" :icon="Connection" size="small" @click="addSubJsonParams(scope.$index, scope.row)"></el-button>
			  </el-tooltip>
			  <el-tooltip content="删除">
				  <el-button :icon="Delete" @click="delJsonParams(scope.$index, scope.row)" size="small"></el-button>
			  </el-tooltip>
			</template>
		</el-table-column>
	</el-table>
</template>

<script>
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Plus, EditPen, CopyDocument, Top, Bottom, Connection, UploadFilled} from '@element-plus/icons-vue'
import {mapState, mapActions, mapGetters} from 'vuex'


export default{
	computed:{
		...mapState(['projectInfo']),
	},
	setup() {
		return {
			Delete,
			Plus,
			View,
			EditPen,
			Connection,
			Top,
			Bottom,
			UploadFilled
		}
	},
	props: ['tableData'],
	data() {
		return {
			append_to_body: true,
			exampleVisible: false,
			explainVisible: false,
			edit_row: {},
			show_overflow_tooltip: true,
			editProps:{
				emitPath: false,
				value: 'id',
				label: 'name',
			},
			loc_list: [],
			json_params:{
				id: 0,
				is_required: true, //是否必填
				name: '' ,//参数名称
				explain: '', //参数说明
				example: '',//参数示例
				type: 'Str',//参数类型
				value: '' ,//参数值
				level: 0,
			},
			type_list: ['Str', 'Int', 'Float', "Bool", 'Dict', 'List', 'Dynamic'],
			method: [],
			default_expand_all: true
		}
	},
	methods: {
		computedStyle(row){
			const width = 350 - row.level * 20
			return {
				"box-sizing": "border-box",
				"float": "right",
				"width": width.toString() + 'px'
			}
		},
		setExplainValue(row){
			this.explainVisible = true
			this.edit_row = row
		},
		saveExplainValue(){
			this.explainVisible = false
			this.edit_row = {}
		},
		setExampleValue(row){
			this.exampleVisible = true
			this.edit_row = row
		},
		saveExampleValue(){
			this.exampleVisible = false
			this.edit_row = {}
		},
		_addJsonParams(data, index, row, add_row) {
			for (let index = 0; index < data.length; index++) {
				const item = data[index]
				if(item.id === row.id){
					//非顶层数据
					if(data.children){
						data.children.splice(index + 1, 0, add_row)
					}else{
						data.splice(index + 1, 0, add_row)
					}
				}else{
					if(item.children && item.children.length > 0) {
						this._addJsonParams(item.children, index, row, add_row)
					}
				}
		    }
		},
		_delJsonParams(data, index, row) {
			for (let index = 0; index < data.length; index++) {
				const item = data[index]
				console.log(item, 'data', row)
				if(item.id === row.id){
					//非顶层数据
					if(data.children){
						data.children.splice(index, 1)
						return;
					}else{
						data.splice(index, 1)
						return;
					}
				}else{
					if(item.children && item.children.length > 0) {
						this._delJsonParams(item.children, index, row)
					}
				}
		    }
		},
		pushJsonParams(){
			this.json_params.id = this.json_params.id + 1
			this.json_params.level = 0
			this.tableData.push(JSON.parse(JSON.stringify(this.json_params)))
		},
		delJsonParams(index, row){
			this._delJsonParams(this.tableData, index, row)
		},
		addJsonParams(index, row){
			this.json_params.id = this.json_params.id + 1
			this.json_params.level = row.level
			this._addJsonParams(this.tableData, index, row, JSON.parse(JSON.stringify(this.json_params)))
		},
		addSubJsonParams(index, row){
			this.json_params.id  = this.json_params.id + 1
			this.json_params.level = row.level + 1
			if (row.hasOwnProperty("children")){
				row.children.push(JSON.parse(JSON.stringify(this.json_params)))
			}else{
				row.children = []
				row.children.splice(index, 0, JSON.parse(JSON.stringify(this.json_params)))
			}	
		},
		async singleRunFunction(){
			const response = await this.$api.singleRunFunction({function_name: this.function_name, params: this.keyData})
			if (response.status === 200){
				if (response.data.result){
					this.func_run_result = response.data.result
				}
				else{
					this.func_run_result = response.data.results
				}
			}
		},
		pushData(){
			const data = JSON.parse(JSON.stringify(this.json_row_data))
			if (this.keyData.length === 0 && this.step_type === this.StepType.Selenium){
				data.type = 'Obj'
			}
			this.keyData.push(data)
		},
		async getPlantElement(){
			const response = await this.$api.getAllPlantElement({project: this.projectInfo.id})
			if (response.status === 200){
				this.loc_list = response.data.results
			}
		},
	},
	created() {
		this.getPlantElement()
	}
}

</script>

<style scoped>
	:deep(.el-textarea__inner){
	  border: none;
	  box-shadow: none;
	}

</style>